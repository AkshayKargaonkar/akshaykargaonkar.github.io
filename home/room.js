// Reads room.glb (made by glb.mjs: packed with meshopt, one mesh per node, one primitive per mesh) into three.js meshes.
import * as THREE from 'three';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const ARR={5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},SIZE={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const NAME={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color',_LIT:'_lit'};
export async function readRoom(buf){
 await MeshoptDecoder.ready;const v=new DataView(buf),n=v.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),bin=28+n,views=[];
 const view=i=>views[i]??=(()=>{const b=J.bufferViews[i],m=b.extensions?.EXT_meshopt_compression;
  if(!m)return new Uint8Array(buf.slice(bin+(b.byteOffset||0),bin+(b.byteOffset||0)+b.byteLength));
  const out=new Uint8Array(m.count*m.byteStride);MeshoptDecoder.decodeGltfBuffer(out,m.count,m.byteStride,new Uint8Array(buf,bin+(m.byteOffset||0),m.byteLength),m.mode,m.filter);return out})();
 const attr=i=>{const a=J.accessors[i],T=ARR[a.componentType],k=SIZE[a.type],b=view(a.bufferView),st=J.bufferViews[a.bufferView].byteStride||k*T.BYTES_PER_ELEMENT,o=a.byteOffset||0,w=k*T.BYTES_PER_ELEMENT;
  if(st===w)return new THREE.BufferAttribute(new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+a.count*w)),k,!!a.normalized);
  const r=new Uint8Array(a.count*w);for(let j=0;j<a.count;j++)r.set(b.subarray(o+j*st,o+j*st+w),j*w);return new THREE.BufferAttribute(new T(r.buffer),k,!!a.normalized)};
 return J.nodes.map(d=>{const p=J.meshes[d.mesh].primitives[0],g=new THREE.BufferGeometry();if(p.indices!=null)g.setIndex(attr(p.indices));for(const k in p.attributes)g.setAttribute(NAME[k],attr(p.attributes[k]));
  const m=new THREE.Mesh(g);m.name=d.name;if(d.translation)m.position.fromArray(d.translation);if(d.rotation)m.quaternion.fromArray(d.rotation);if(d.scale)m.scale.fromArray(d.scale);m.updateMatrixWorld(true);return m})}
