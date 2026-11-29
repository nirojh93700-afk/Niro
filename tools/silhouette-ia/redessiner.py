import sys,time,torch
from diffusers import AutoPipelineForImage2Image
from PIL import Image,ImageOps
torch.set_num_threads(4)
src,out,strength,seed=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4])
t=time.time()
pipe=AutoPipelineForImage2Image.from_pretrained('stabilityai/sd-turbo',torch_dtype=torch.float32)
im=Image.open(src).convert('RGB');w,h=im.size;s=896/max(w,h);im=im.resize((int(w*s)//8*8,int(h*s)//8*8))
P=("black and white laser cut wood stencil of a sitting fox, woodcut style, solid black silhouette with bold thick black lines, "
   "white flame shaped fur cut-outs, clear face with eyes and nose, pure white background, no ground, high contrast, vector stencil")
N="grey, shading, gradient, photo, colour, background, texture, sketch, pencil, pedestal, base, ground, frame"
g=torch.Generator().manual_seed(seed)
r=pipe(prompt=P,negative_prompt=N,image=im,strength=strength,num_inference_steps=int(sys.argv[5]) if len(sys.argv)>5 else 4,guidance_scale=0.0,generator=g).images[0]
r.save(out);print('ok',out,round(time.time()-t),'s')
