export type Point={lat:number;lng:number};
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const wrap=(lon:number)=>((lon+180)%360+360)%360-180;
export const world=(zoom:number)=>256*2**zoom;
export function project(p:Point,z:number){const s=world(z),a=clamp(p.lat,-85.05112878,85.05112878)*Math.PI/180;return {x:(wrap(p.lng)+180)/360*s,y:(1-Math.log(Math.tan(a)+1/Math.cos(a))/Math.PI)/2*s};}
export function unproject(x:number,y:number,z:number):Point{const s=world(z);return {lng:wrap(x/s*360-180),lat:Math.atan(Math.sinh(Math.PI*(1-2*clamp(y,0,s)/s)))*180/Math.PI};}
export function mapBounds(p:Point,z:number,w:number,h:number){const c=project(p,z),a=unproject(c.x-w/2,c.y-h/2,z),b=unproject(c.x+w/2,c.y+h/2,z);return {south:b.lat,north:a.lat,west:w>=world(z)?-180:a.lng,east:w>=world(z)?180:b.lng};}
export function offsetPoint(p:Point,center:Point,z:number){const a=project(p,z),c=project(center,z),s=world(z);let dx=a.x-c.x;if(dx>s/2)dx-=s;if(dx< -s/2)dx+=s;return {x:dx,y:a.y-c.y};}
