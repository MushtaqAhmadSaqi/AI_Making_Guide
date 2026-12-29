// Orthographic Blender scene rasterizer. Camera-space softbox reflections, depth occlusion, brushed finish.
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <vector>
#include <cstdint>
#include <cstdlib>
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float a)const{return {x*a,y*a,z*a};}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
struct Matrix{float a[3][4];V point(V p){
 auto row=[&](int i){return a[i][0]*p.x+a[i][1]*p.y+a[i][2]*p.z+a[i][3];};
 return {row(0),row(1),row(2)};}};
struct Tri{int i,j,k;};
struct Mesh{vector<V> v;vector<Tri> t;int mat;};
struct RGB{unsigned char r,g,b;};
static inline float square(float x){return x*x;}
static inline float bell(float x){return 1.f/square(1+x*x);}
static inline float rnd(unsigned x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return (x&65535)/65536.f-.5f;}
static inline unsigned char clip8(float a){return (unsigned char)min(255.f,max(0.f,a));}
const V base[]={{39,58,75},{155,181,195},{17,30,42},{79,172,196},{236,86,25},{105,140,156},{223,125,59},{238,231,199}};
V shade(V n,int m,float x,float y){
 V r=n*(2*n.z)-V{0,0,1};
 float k=max(0.f,n.dot({-.57,.74,.35})),rim=max(0.f,n.dot({.7,.62,-.36}));
 float a=r.x+.22*x+.09*y,b=r.y+.16*y;
 float soft=bell((a+.71)*4.3f)+.7f*bell((a-.49)*6.5f)+.19f*bell(a*2.7f);
 float spec=soft*(.46f+.54f*abs(r.z))+.94f*bell((b-.72)*7)+.6f*bell((b+.92)*13);
 float strip=bell((a+.41)*19)+.75f*bell((a-.82)*25)+.62f*bell((b+.42)*16);
 float f=.32f+.68f*k+.22f*rim+.19f*max(n.z,0.f)+.38f*spec;
 bool paint=m==4||m==3;
 if(paint)f+=.26f;
 if(m==1||m==6||m==5)f+=.26f*strip;
 V c=base[m]*f+V{164,204,231}*((.44f*spec+.49f*strip)*(m==2?.13f:m==0?.28f:paint?.32f:.86f));
 return c+V{255,179,99}*(rim*rim*(m==2?.1f:.37f))+V{53,77,99}*(square(1-n.z)*.8f);
}
int main(int argc,char**argv){
 if(argc<5)return 2;
 int w=atoi(argv[1]),h=w*16/9,start=atoi(argv[2]),end=atoi(argv[3]),step=atoi(argv[4]);
 FILE*in=fopen("cache/meshes.bin","rb");if(!in)return 3;
 auto read=[&](void*p,size_t n){if(fread(p,1,n,in)!=n)exit(4);};
 auto num=[&](){int k;read(&k,4);return k;};
 int nm=num(),no=num();vector<Mesh> ms(nm);vector<int> ids(no);vector<Matrix> mats(no);
 for(auto &m:ms){m.v.resize(num());m.t.resize(num());m.mat=num();read(m.v.data(),m.v.size()*12);read(m.t.data(),m.t.size()*12);}
 read(ids.data(),4*no);long offset=ftell(in);
 vector<float> depth(w*h);vector<RGB> img(w*h),bg(w*h);vector<V> q;
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
  float u=float(x)/w-.5f,v=float(y)/h;float t=bell((v-.48f)*4.3f)*bell((u+.23f)*1.75f);
  float edge=bell((u-.42f)*3.8f)*bell((v-.56f)*6);
  float grain=rnd(y*w+x)*4;
  bg[y*w+x]={clip8(5+17*t+11*edge+grain),clip8(10+34*t+12*edge+grain),clip8(17+44*t+13*edge+grain)};}
 for(int frame=start;frame<end;frame+=step){
  float width;fseek(in,offset+frame*(4+48*no),SEEK_SET);read(&width,4);read(mats.data(),no*48);
  float s=w/width;
  fill(depth.begin(),depth.end(),-100.f);img=bg;
  for(int oi=0;oi<no;oi++){
   Matrix &mat=mats[oi];if(square(mat.a[0][2])+square(mat.a[1][2])+square(mat.a[2][2])<.0000001f)continue;
   Mesh &mesh=ms[ids[oi]];q.resize(mesh.v.size());
   for(size_t j=0;j<q.size();j++){V v=mat.point(mesh.v[j]);q[j]={w*.5f+s*v.x,h*.5f-s*v.y,v.z};}
   for(auto t:mesh.t){
    V a=q[t.i],b=q[t.j],c=q[t.k],ab=b-a,ac=c-a;
    float det=ab.x*ac.y-ab.y*ac.x;if(det>=-1e-6f)continue;
    int L=max(0,(int)ceilf(min({a.x,b.x,c.x}))),R=min(w-1,(int)floorf(max({a.x,b.x,c.x})));
    int T=max(0,(int)ceilf(min({a.y,b.y,c.y}))),B=min(h-1,(int)floorf(max({a.y,b.y,c.y})));
    if(L>R||T>B)continue;
    float ux=ac.y/det,uy=-ac.x/det,vx=-ab.y/det,vy=ab.x/det;
    V n=V{ab.x/s,-ab.y/s,ab.z}.cross({ac.x/s,-ac.y/s,ac.z});n=n*(1.f/sqrtf(n.dot(n)));
    int m=mesh.mat;
    for(int y=T;y<=B;y++){
     int left=L,right=R;
     if(R-L>18){
       float lo=1e7f,hi=-1e7f;
       auto edge=[&](V v,V w){
        if(y>=min(v.y,w.y)&&y<=max(v.y,w.y)&&v.y!=w.y){
         float xx=v.x+(w.x-v.x)*((y-v.y)/(w.y-v.y));lo=min(lo,xx);hi=max(hi,xx);}
       };
       edge(a,b);edge(b,c);edge(c,a);left=max(L,int(lo)-2);right=min(R,int(hi)+2);
     }
     float u=(left-a.x)*ux+(y-a.y)*uy,v=(left-a.x)*vx+(y-a.y)*vy;
     for(int x=left;x<=right;x++,u+=ux,v+=vx){
      if(u<-.00002f||v<-.00002f||u+v>1.00002f)continue;
      int p=y*w+x;float z=a.z+u*ab.z+v*ac.z;if(z<=depth[p])continue;depth[p]=z;
      float X=2.f*x/w-1.f,Y=1.f-2.f*y/h;
      V color=shade(n,m,X,Y);
      float shine=.91f-.12f*X+.15f*Y+ .07f*(z+24.f);
      if(m==4||m==3){
       // Narrow rim light on the chamfers. Satin finish on the cut ceramic.
       float rel=1.f-2.f*y/h;
       float stripe=bell((X-.43f+.35f*rel)*6.f)+bell((X+.28f+.42f*rel)*7.f);
       shine*=.78f+.45f*rel+.24f*stripe;
       color=color+V{41,49,56}*stripe;
       if(n.y<-.18f)shine*=.51f;
       if(n.y>.36f)shine*=1.23f;
       shine+=rnd(y)*.021f;
      }
      if(m==0||m==2||m==1||m==6){
       V va=mesh.v[t.i],local=va+(mesh.v[t.j]-va)*u+(mesh.v[t.k]-va)*v;
       float radius=sqrtf(local.x*local.x+local.y*local.y);
       shine+=.115f*rnd(unsigned(radius*153))+.13f*bell((radius-2.1f)*4);
       if(m==0&&frame>=482&&radius<2.7f){
        float dx=max(0.f,abs(abs(local.x)-.92f)-.54f),dy=max(0.f,abs(local.y)-.57f);
        float amount=clamp((frame-(local.x>0?662.f:482.f))/13.f,0.f,1.f);
        shine*=1-.85f*amount/(1+36*(dx*dx+dy*dy));
        color=color+(local.x>0?V{52,14,1}:V{1,24,29})*(amount*bell(dx*2.5f)*bell((local.y+.44f)*1.1f));
       }
       if(m==0&&radius>2.97f&&radius<3.75f)shine*=.55f;
      }
      color=color*max(.4f,shine);float noise=rnd(p)*6;
      img[p]={clip8(color.x+noise),clip8(color.y+noise),clip8(color.z+noise)};
     }
    }
   }
  }
  // Depth-aware micro contact shadows, evaluated at three screen radii
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){
   int p=y*w+x;float z=depth[p];if(z<-80)continue;
   float oc=0;
   for(float r:{.018f,.053f,.15f}){
    int d=max(1,int(s*r));if(x<d||x>=w-d||y<d||y>=h-d)continue;
    for(int j:{-d,d,-d*w,d*w}){float dz=depth[p+j]-z;if(dz>.82f*r&&dz<1.3f)oc+=.064f/(1+dz);}
   }
   RGB &c=img[p];float f=(1-oc);
   c={clip8(c.r*f),clip8(c.g*f),clip8(c.b*f)};
  }
  if(fwrite(img.data(),3,w*h,stdout)!=size_t(w*h))return 5;
 }
}
