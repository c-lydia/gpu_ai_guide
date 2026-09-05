import { useState, useMemo, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

/* ── Palette (section-specific accent system) ─────────────────── */
const P = {
  bg: "#0a1020", sur: "#111b30", card: "#182640", bdr: "#3a4e6b",
  txt: "#f5f7fb", mut: "#b7c5d9", cod: "#0b1426",
  arch: "#60a5fa", pipe: "#a78bfa", hw: "#fb923c",
  train: "#34d399", yolo: "#2dd4bf", attn: "#f472b6",
};

/* ── Syntax highlighter (Nord-inspired) ───────────────────────── */
function hl(raw) {
  let h = raw.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const toks=[]; let n=0;
  const put=(t,s)=>{ const k=`\x02${n++}\x02`; toks.push({k,t,s}); return k; };
  h=h.replace(/(#[^\n]*)/g, t=>put(t,"color:#91a8c4;font-style:italic"));
  h=h.replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, t=>put(t,"color:#a3be8c"));
  h=h.replace(/\b(import|from|as|class|def|for|in|if|elif|else|return|True|False|None|with|self|pass|not|and|or|is|lambda|yield|raise|except|try|finally|while|async|await|global|break|continue)\b/g, t=>put(t,"color:#81a1c1;font-weight:600"));
  h=h.replace(/\b(torch|nn|F|np|print|len|range|list|dict|str|int|float|bool|super|math)\b/g, t=>put(t,"color:#88c0d0"));
  h=h.replace(/\b(\d+\.?\d*(?:[eE][+-]?\d+)?)\b/g, t=>put(t,"color:#b48ead"));
  h=h.replace(/(@\w+)/g, t=>put(t,"color:#8fbcbb"));
  toks.forEach(({k,t,s})=>{ h=h.split(k).join(`<span style="${s}">${t}</span>`); });
  return h;
}

/* ── Shared micro-components ─────────────────────────────────── */
const CodeBlock = ({ code, title }) => {
  const [cp,setCp]=useState(false);
  return (
    <div style={{borderRadius:8,overflow:"hidden",border:`1px solid ${P.bdr}`,marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 14px",background:"#10102a",borderBottom:`1px solid ${P.bdr}`}}>
        <span style={{color:P.mut,fontSize:11,fontFamily:"monospace"}}>{title||"python"}</span>
        <button onClick={()=>{navigator.clipboard?.writeText(code);setCp(true);setTimeout(()=>setCp(false),1800);}}
          style={{background:"none",border:"none",color:cp?P.train:P.mut,cursor:"pointer",fontSize:11,padding:"2px 6px"}}>
          {cp?"Copied":"Copy"}
        </button>
      </div>
      <pre style={{margin:0,padding:"13px 16px",background:P.cod,overflowX:"auto",fontSize:12,fontFamily:"'JetBrains Mono','Fira Code','Cascadia Code','Consolas',monospace",lineHeight:1.85}}>
        <code dangerouslySetInnerHTML={{__html:hl(code)}}/>
      </pre>
    </div>
  );
};

const Tag = ({children,color=P.arch})=>(
  <span style={{background:color+"20",color,border:`1px solid ${color}40`,borderRadius:10,padding:"2px 9px",fontSize:11,fontWeight:600,marginRight:5}}>{children}</span>
);

const Note = ({icon,title,children,color=P.arch})=>(
  <div style={{background:color+"10",border:`1px solid ${color}30`,borderRadius:8,padding:14,marginBottom:14}}>
    <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
      <span style={{fontSize:16}}>{icon}</span>
      <strong style={{color,fontSize:13}}>{title}</strong>
    </div>
    <p style={{color:P.mut,fontSize:13,lineHeight:1.7,margin:0}}>{children}</p>
  </div>
);

const Tabs2 = ({tabs,active,setActive,color=P.arch})=>(
  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
    {tabs.map((t,i)=>(
      <button key={i} onClick={()=>setActive(i)} style={{
        padding:"5px 13px",borderRadius:6,fontSize:12,cursor:"pointer",fontWeight:active===i?700:400,
        background:active===i?color+"25":P.sur,color:active===i?color:P.mut,
        border:`1px solid ${active===i?color:P.bdr}`,transition:"all .15s"
      }}>{t}</button>
    ))}
  </div>
);

/* ══════════════════════════════════════════════════════════════
   SECTION 1 — COMPUTER ARCHITECTURE
═══════════════════════════════════════════════════════════════ */
const ArchSection = () => {
  const [view,setView]=useState("overview");
  const acc=P.arch;

  const memLayers=[
    {name:"Registers",size:"~256 KB",cycles:"0–1",w:"16%",c:P.train},
    {name:"L1 / Shared Mem",size:"~1 MB",cycles:"4",w:"32%",c:P.arch},
    {name:"L2 Cache",size:"~40 MB",cycles:"20",w:"50%",c:P.pipe},
    {name:"VRAM (HBM)",size:"40–80 GB",cycles:"200",w:"70%",c:P.hw},
    {name:"System RAM",size:"256+ GB",cycles:"800+",w:"100%",c:P.mut},
  ];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>Computer Architecture</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>Why GPUs dominate AI workloads comes down to a fundamental design philosophy: CPUs are optimised for <em style={{color:acc}}>low-latency serial tasks</em>; GPUs for <em style={{color:acc}}>high-throughput parallel tasks</em>.</p>

      {/* CPU vs GPU core grid */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:14}}>
        {/* CPU card */}
        <div style={{flex:1,minWidth:230,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16}}>
          <div style={{color:P.arch,fontWeight:700,fontSize:14,marginBottom:10}}>CPU — 8 Powerful Cores</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5,marginBottom:10}}>
            {Array(8).fill(0).map((_,i)=>(
              <div key={i} style={{background:P.arch+"22",border:`1px solid ${P.arch}44`,borderRadius:5,padding:"8px 4px",textAlign:"center"}}>
                <div style={{fontSize:18}}>⬛</div>
                <div style={{fontSize:8,color:P.arch,fontWeight:600,marginTop:2}}>Core {i+1}</div>
                <div style={{fontSize:7,color:P.mut,marginTop:1}}>4MB L3</div>
              </div>
            ))}
          </div>
          <div style={{background:P.arch+"12",border:`1px solid ${P.arch}30`,borderRadius:5,padding:"5px 10px",fontSize:11,color:P.mut,textAlign:"center",marginBottom:8}}>
            64 GB DDR5 · 50 GB/s bandwidth
          </div>
          <div style={{fontSize:11,color:P.mut,lineHeight:1.8}}>
            YES Complex control flow<br/>YES Low latency serial work<br/>YES Large cache hierarchy<br/>NO Limited parallelism
          </div>
        </div>

        {/* GPU card */}
        <div style={{flex:1,minWidth:230,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16}}>
          <div style={{color:P.train,fontWeight:700,fontSize:14,marginBottom:10}}>GPU — 10,496 CUDA Cores (A100)</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:2,marginBottom:10}}>
            {Array(8).fill(0).map((_,sm)=>(
              <div key={sm} style={{background:P.train+"12",border:`1px solid ${P.train}30`,borderRadius:3,padding:2}}>
                <div style={{fontSize:7,color:P.train,textAlign:"center",marginBottom:2}}>SM{sm}</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1}}>
                  {Array(16).fill(0).map((_,c)=>(
                    <div key={c} style={{aspectRatio:"1",background:P.train+"70",borderRadius:1}}/>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{background:P.train+"12",border:`1px solid ${P.train}30`,borderRadius:5,padding:"5px 10px",fontSize:11,color:P.mut,textAlign:"center",marginBottom:8}}>
            80 GB HBM2e · 2,039 GB/s bandwidth
          </div>
          <div style={{fontSize:11,color:P.mut,lineHeight:1.8}}>
            YES Massive SIMT parallelism<br/>YES Huge memory bandwidth<br/>YES Tensor Core GEMM units<br/>NO Poor at branchy code
          </div>
        </div>
      </div>

      {/* Memory hierarchy */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:P.hw,fontWeight:700,fontSize:14,marginBottom:4}}>Memory Hierarchy — Closer = Faster, Smaller</div>
        <p style={{color:P.mut,fontSize:12,lineHeight:1.6,marginBottom:12}}>Every memory access has to travel through this hierarchy. Cache misses that reach VRAM cost ~200 cycles — 50× slower than registers.</p>
        {memLayers.map((m,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:5}}>
            <div style={{width:m.w,background:m.c+"25",border:`1px solid ${m.c}50`,borderRadius:4,padding:"5px 10px",fontSize:12,color:m.c,fontWeight:600,transition:"width .3s",whiteSpace:"nowrap"}}>
              {m.name}
            </div>
            <div style={{fontSize:11,color:P.mut,whiteSpace:"nowrap"}}>{m.size} · {m.cycles} cycles</div>
          </div>
        ))}
      </div>

      {/* SIMT vs sequential */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:14}}>
        <div style={{flex:1,minWidth:220,background:"#ef444412",border:`1px solid #ef444430`,borderRadius:8,padding:14}}>
          <div style={{color:"#ef4444",fontWeight:700,fontSize:13,marginBottom:8}}>CPU — Sequential</div>
          <pre style={{margin:0,fontSize:11,fontFamily:"monospace",color:P.mut,lineHeight:1.8}}>
{`for i in range(1_000_000):
    result[i] = a[i] * b[i]
# 1 million ops, one-by-one`}
          </pre>
        </div>
        <div style={{flex:1,minWidth:220,background:P.train+"10",border:`1px solid ${P.train}30`,borderRadius:8,padding:14}}>
          <div style={{color:P.train,fontWeight:700,fontSize:13,marginBottom:8}}>GPU — SIMT Parallel</div>
          <pre style={{margin:0,fontSize:11,fontFamily:"monospace",color:P.mut,lineHeight:1.8}}>
{`# All 1M ops simultaneously!
result = a * b  # PyTorch
# GPU dispatches 1M threads`}
          </pre>
        </div>
      </div>

      {/* Thread hierarchy */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:P.pipe,fontWeight:700,fontSize:14,marginBottom:12}}>GPU Thread Hierarchy</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          {[
            {name:"Grid",desc:"Entire kernel launch; all thread blocks",icon:"01",c:P.pipe},
            {name:"Block (CTA)",desc:"Up to 1024 threads; share L1 + shared memory",icon:"02",c:P.arch},
            {name:"Warp",desc:"32 threads executing same instruction (SIMT lockstep)",icon:"03",c:P.hw},
            {name:"Thread",desc:"Single lane; has its own registers and program counter",icon:"04",c:P.train},
          ].map((t,i)=>(
            <div key={i} style={{flex:1,minWidth:140,background:t.c+"10",border:`1px solid ${t.c}30`,borderRadius:8,padding:12}}>
              <div style={{fontSize:22,marginBottom:4}}>{t.icon}</div>
              <div style={{color:t.c,fontWeight:700,fontSize:13}}>{t.name}</div>
              <div style={{color:P.mut,fontSize:11,marginTop:4,lineHeight:1.5}}>{t.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <CodeBlock title="python — checking GPU info" code={`import torch

# Check GPU availability
print(torch.cuda.is_available())       # True
print(torch.cuda.get_device_name(0))  # NVIDIA A100-SXM4-80GB

# Move tensors to GPU — this is where the magic lives
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
x = torch.randn(10000, 10000).to(device)  # 100M floats on GPU

# Parallel matrix multiply — Tensor Cores fire up
y = x @ x.T  # [10000, 10000] in ~0.5ms on A100 vs ~40s on CPU

# Memory info
print(f"VRAM used: {torch.cuda.memory_allocated()/1e9:.2f} GB")
print(f"VRAM total: {torch.cuda.get_device_properties(0).total_memory/1e9:.1f} GB")`}/>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   SECTION 2 — GPU PIPELINE
═══════════════════════════════════════════════════════════════ */
const PipelineSection = () => {
  const [mode,setMode]=useState("compute");
  const [step,setStep]=useState(0);
  const acc=P.pipe;

  const graphicsStages=[
    {name:"Input Assembly",icon:"01",c:P.arch,desc:"Vertex buffers (VBOs) and index buffers (IBOs) are read from GPU VRAM. The GPU assembles raw data into geometric primitives — triangles, lines, or points."},
    {name:"Vertex Shader",icon:"02",c:P.pipe,desc:"Programmable per-vertex stage. Each vertex is transformed from 3D world space → clip space using Model × View × Projection matrices. Thousands of vertices processed in parallel."},
    {name:"Tessellation",icon:"03",c:P.train,desc:"Optional stage (DX11+). Subdivides coarse meshes into finer geometry on-the-fly for smooth curved surfaces, adaptive LOD based on camera distance."},
    {name:"Rasterization",icon:"04",c:P.hw,desc:"Fixed-function hardware converts each triangle into screen-space fragments (potential pixels). Generates one fragment per covered pixel with interpolated attributes (UV, normals, colors)."},
    {name:"Fragment Shader",icon:"05",c:P.yolo,desc:"Programmable per-fragment stage. Calculates final pixel color using textures, PBR lighting models, shadows, reflections. This is where game visuals live — and it's massively parallel."},
    {name:"Output Merger",icon:"06",c:P.attn,desc:"Fixed-function depth test (z-buffer), stencil test, and alpha blending. Only fragments that pass tests write to the framebuffer. Result is a 2D image sent to the display."},
  ];

  const computeStages=[
    {name:"CPU Dispatch",icon:"01",c:P.arch,desc:"CPU calls cudaLaunchKernel() (or PyTorch's C++ backend). Specifies a 3D grid of thread blocks (gridDim) and threads per block (blockDim). This schedules the work but doesn't execute it yet."},
    {name:"GigaThread Engine",icon:"02",c:P.pipe,desc:"The GPU's top-level scheduler distributes thread blocks across Streaming Multiprocessors (SMs). Blocks queue until an SM has enough free registers and shared memory to run them."},
    {name:"Warp Scheduler",icon:"03",c:P.train,desc:"Each SM has 4+ warp schedulers. A warp = 32 threads. Schedulers issue instructions to CUDA cores every cycle. If a warp stalls (memory access), another warp runs — hiding latency."},
    {name:"Tensor / CUDA Cores",icon:"04",c:P.hw,desc:"CUDA cores handle standard FP/INT ops. Tensor Cores (A100: 432 of them) perform 4×4 FP16 matrix multiply-accumulate (MMA) in 1 cycle — essential for neural network GEMM operations."},
    {name:"Memory Subsystem",icon:"05",c:P.yolo,desc:"L1 + shared memory: ~4 cycles. L2: ~20 cycles. HBM (VRAM): ~200 cycles. Coalesced access (threads access contiguous addresses) is critical — uncoalesced kills performance 8–32×."},
    {name:"Sync & Output",icon:"06",c:P.attn,desc:"__syncthreads() ensures all threads in a block finish before continuing. cudaStreamSynchronize() for async multi-stream work. Results written back to VRAM; CPU can then read them via PCIe."},
  ];

  const stages=mode==="compute"?computeStages:graphicsStages;
  const s=stages[step];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>GPU Pipeline</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>GPUs have two fundamental pipeline modes. The <strong style={{color:P.arch}}>graphics pipeline</strong> renders 3D scenes; the <strong style={{color:P.train}}>compute pipeline</strong> powers ML workloads. Both exploit SIMT parallelism.</p>

      <div style={{display:"flex",gap:8,marginBottom:18}}>
        {[["compute","Compute (ML)"],["graphics","Graphics (3D)"]].map(([m,l])=>(
          <button key={m} onClick={()=>{setMode(m);setStep(0);}} style={{
            padding:"8px 18px",borderRadius:8,border:`1px solid ${mode===m?acc:P.bdr}`,
            background:mode===m?acc+"20":P.sur,color:mode===m?acc:P.mut,
            fontWeight:mode===m?700:400,fontSize:13,cursor:"pointer"
          }}>{l}</button>
        ))}
      </div>

      {/* Stage chips */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14,marginBottom:14,overflowX:"auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:0,minWidth:"max-content"}}>
          {stages.map((sg,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center"}}>
              <button onClick={()=>setStep(i)} style={{
                display:"flex",flexDirection:"column",alignItems:"center",gap:5,
                padding:"10px 12px",borderRadius:8,border:`2px solid ${step===i?sg.c:P.bdr}`,
                background:step===i?sg.c+"20":P.sur,cursor:"pointer",minWidth:88,
                transition:"all .2s"
              }}>
                <span style={{fontSize:20}}>{sg.icon}</span>
                <span style={{fontSize:9,color:step===i?sg.c:P.mut,fontWeight:600,textAlign:"center",lineHeight:1.3}}>{sg.name}</span>
              </button>
              {i<stages.length-1&&(
                <div style={{width:22,height:2,background:`linear-gradient(90deg,${stages[i].c}80,${stages[i+1].c}80)`,margin:"0 2px"}}/>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active stage detail */}
      <div style={{background:s.c+"0c",border:`1px solid ${s.c}40`,borderRadius:10,padding:18,marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
          <span style={{fontSize:36}}>{s.icon}</span>
          <div>
            <div style={{color:s.c,fontWeight:800,fontSize:18}}>{s.name}</div>
            <div style={{color:P.mut,fontSize:12}}>Stage {step+1} of {stages.length} · {mode==="compute"?"Compute pipeline":"Graphics pipeline"}</div>
          </div>
        </div>
        <p style={{color:P.mut,fontSize:13,lineHeight:1.75,margin:"0 0 12px"}}>{s.desc}</p>
        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0}
            style={{padding:"6px 16px",borderRadius:6,border:`1px solid ${P.bdr}`,background:P.sur,color:P.txt,cursor:step===0?"not-allowed":"pointer",opacity:step===0?.4:1,fontSize:13}}>
            ← Prev
          </button>
          <button onClick={()=>setStep(Math.min(stages.length-1,step+1))} disabled={step===stages.length-1}
            style={{padding:"6px 16px",borderRadius:6,border:`1px solid ${acc}`,background:acc,color:"white",cursor:step===stages.length-1?"not-allowed":"pointer",opacity:step===stages.length-1?.4:1,fontSize:13}}>
            Next →
          </button>
        </div>
      </div>

      {mode==="compute"?(
        <CodeBlock title="CUDA kernel (C++) — vector addition" code={`// Every CUDA thread handles exactly one element
__global__ void vecAdd(float* a, float* b, float* c, int N) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < N) c[i] = a[i] + b[i];  // parallel across N threads
}

// CPU launches the kernel
int N = 1000000;
int threads = 256;                         // threads per block
int blocks  = (N + threads - 1) / threads; // = 3907 blocks
vecAdd<<<blocks, threads>>>(d_a, d_b, d_c, N);
cudaDeviceSynchronize();

// The identical operation in PyTorch (same GPU parallelism, Python API)
c = a + b   # torch.Tensor on .cuda() — dispatches CUDA kernel automatically

# Check occupancy (how well SM resources are used)
import torch
print(torch.cuda.max_memory_allocated() / 1e9, "GB peak")`}/>
      ):(
        <CodeBlock title="GLSL fragment shader — PBR lighting (runs per-pixel on GPU)" code={`// This runs in parallel for every pixel covered by geometry
uniform vec3  albedo;        // base color
uniform float roughness;     // 0 = mirror, 1 = diffuse
uniform float metallic;      // 0 = dielectric, 1 = metal
uniform vec3  lightPos;
in vec3 FragPos; in vec3 Normal; in vec2 TexCoords;
out vec4 FragColor;

void main() {
    vec3 N = normalize(Normal);
    vec3 V = normalize(camPos - FragPos);
    vec3 L = normalize(lightPos - FragPos);
    vec3 H = normalize(V + L);

    // Cook-Torrance BRDF
    float NDF = DistributionGGX(N, H, roughness);
    float G   = GeometrySmith(N, V, L, roughness);
    vec3  F   = fresnelSchlick(max(dot(H, V), 0.0), F0);

    vec3 num   = NDF * G * F;
    float denom = 4.0 * max(dot(N,V),0.0) * max(dot(N,L),0.0) + 0.0001;
    vec3 specular = num / denom;

    FragColor = vec4((kD * albedo / PI + specular) * radiance * NdotL, 1.0);
}`}/>
      )}
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   SECTION 3 — HARDWARE ACCELERATION
═══════════════════════════════════════════════════════════════ */
const HardwareSection = () => {
  const [prec,setPrec]=useState("FP16");
  const acc=P.hw;

  const perf=[
    {name:"i9-13900K (CPU)",tf:0.9,c:P.arch},
    {name:"RTX 4090",tf:82.6,c:P.pipe},
    {name:"A100 (FP16)",tf:312,c:P.train},
    {name:"H100 (FP8)",tf:3958,c:P.hw},
  ];
  const logMin=Math.log10(0.5), logMax=Math.log10(5000);
  const pct=v=>((Math.log10(v)-logMin)/(logMax-logMin)*100).toFixed(1)+"%";

  const precInfo={
    FP32:{c:P.arch,title:"FP32 — 32-bit Float (Full Precision)",desc:"1 sign + 8 exponent + 23 mantissa bits. Standard training precision. Highest accuracy but slowest and most memory-hungry. A100: 19.5 TFLOPS FP32.",tags:["Highest accuracy","Baseline speed","2× memory vs FP16"]},
    FP16:{c:P.pipe,title:"FP16 — 16-bit Float (Half Precision)",desc:"1+5+10 bits. 2× faster on Tensor Cores, 50% less memory. Risk: small exponent range causes overflow/underflow → use GradScaler (loss scaling).",tags:["2× faster","50% memory","Needs loss scaling"]},
    BF16:{c:P.train,title:"BF16 — Brain Float 16 (Google / TPU / A100)",desc:"1+8+7 bits. Same exponent range as FP32 → no overflow risk. Less mantissa precision but works great for LLMs. No loss scaling needed. Recommended for modern hardware.",tags:["No overflow","2× faster","Best for LLMs"]},
    INT8:{c:P.hw,title:"INT8 — 8-bit Integer (Inference)",desc:"4× memory reduction vs FP32, 2–4× throughput on INT8 accelerators. Post-training quantisation maps FP32 weights to INT8 with a scale factor. Slight accuracy loss.",tags:["4× memory reduction","Inference only","~1% accuracy drop"]},
  };
  const pi=precInfo[prec];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>Hardware Acceleration</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>AI acceleration is driven by three pillars: specialised matrix-multiply hardware (Tensor Cores), massive memory bandwidth, and reduced numerical precision.</p>

      {/* Performance comparison */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:4}}>Peak Tensor TFLOPS (log scale)</div>
        <p style={{color:P.mut,fontSize:12,marginBottom:12}}>The difference between CPU and H100 is ~4,400×. Log scale used so CPU is visible at all.</p>
        {perf.map((d,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <div style={{width:170,textAlign:"right",fontSize:11,color:P.mut}}>{d.name}</div>
            <div style={{flex:1,background:P.sur,borderRadius:4,height:26,overflow:"hidden",position:"relative"}}>
              <div style={{width:pct(d.tf),height:"100%",background:`linear-gradient(90deg,${d.c}80,${d.c})`,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"flex-end",paddingRight:8,minWidth:60,transition:"width .5s"}}>
                <span style={{fontSize:10,color:"white",fontWeight:700}}>{d.tf>=1000?`${(d.tf/1000).toFixed(1)}K`:d.tf} TFLOPS</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tensor Core MMA */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:4}}>Tensor Core — 4×4 Matrix Multiply-Accumulate</div>
        <p style={{color:P.mut,fontSize:12,lineHeight:1.6,marginBottom:12}}>D = A×B + C performed in <strong style={{color:acc}}>one clock cycle</strong> per Tensor Core. A100 has 432 Tensor Cores = 432 simultaneous 4×4 MMAs.</p>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          {[
            {label:"A (FP16)",c:P.arch},
            {label:"×",c:P.txt,isOp:true},
            {label:"B (FP16)",c:P.pipe},
            {label:"+",c:P.txt,isOp:true},
            {label:"C (FP32)",c:P.train},
            {label:"=",c:P.txt,isOp:true},
            {label:"D (FP32)",c:P.hw},
          ].map((m,i)=>m.isOp?(
            <span key={i} style={{fontSize:22,color:P.mut,fontWeight:300}}>{m.label}</span>
          ):(
            <div key={i} style={{textAlign:"center"}}>
              <div style={{fontSize:10,color:m.c,marginBottom:3,fontWeight:600}}>{m.label}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,22px)",gap:2}}>
                {Array(16).fill(0).map((_,j)=>(
                  <div key={j} style={{width:22,height:22,background:m.c+"35",border:`1px solid ${m.c}60`,borderRadius:3,fontSize:7,display:"flex",alignItems:"center",justifyContent:"center",color:m.c}}>
                    {(Math.random()*2-1).toFixed(1)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mixed precision selector */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:10}}>Mixed Precision — Pick a Format</div>
        <Tabs2 tabs={["FP32","FP16","BF16","INT8"]} active={["FP32","FP16","BF16","INT8"].indexOf(prec)} setActive={i=>setPrec(["FP32","FP16","BF16","INT8"][i])} color={acc}/>
        <div style={{background:pi.c+"10",border:`1px solid ${pi.c}30`,borderRadius:8,padding:14}}>
          <div style={{color:pi.c,fontWeight:700,fontSize:13,marginBottom:6}}>{pi.title}</div>
          <p style={{color:P.mut,fontSize:13,lineHeight:1.7,margin:"0 0 10px"}}>{pi.desc}</p>
          <div>{pi.tags.map((t,i)=><Tag key={i} color={pi.c}>{t}</Tag>)}</div>
        </div>
      </div>

      <CodeBlock title="python — mixed precision training (AMP)" code={`import torch
from torch.cuda.amp import autocast, GradScaler

model = MyModel().cuda()
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4)
scaler = GradScaler()   # handles FP16 loss scaling

for images, labels in dataloader:
    images, labels = images.cuda(), labels.cuda()
    optimizer.zero_grad()

    # Forward pass in FP16 — 2× faster, 50% memory
    with autocast():
        outputs = model(images)
        loss = criterion(outputs, labels)

    # Scale loss to prevent FP16 underflow → backward → unscale → step
    scaler.scale(loss).backward()
    scaler.unscale_(optimizer)
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    scaler.step(optimizer)
    scaler.update()

# BF16 (A100/H100) — no scaler needed, same exponent as FP32
with autocast(dtype=torch.bfloat16):
    outputs = model(images)

# INT8 inference quantisation
model_int8 = torch.quantization.quantize_dynamic(
    model_fp32, {torch.nn.Linear}, dtype=torch.qint8
)  # ~4× smaller, ~2× faster on CPU`}/>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   SECTION 4 — TRAINING vs INFERENCE
═══════════════════════════════════════════════════════════════ */
const TrainingSection = () => {
  const [phase,setPhase]=useState("forward");
  const acc=P.train;

  const lossData=useMemo(()=>
    Array.from({length:30},(_,i)=>({
      epoch:i+1,
      train: +(2.4*Math.exp(-0.18*i)+0.08+(Math.random()*.12-.06)).toFixed(4),
      val:   +(2.6*Math.exp(-0.15*i)+0.12+(Math.random()*.14-.07)).toFixed(4),
    })),[]);

  const phases={
    forward:{label:"Forward Pass",icon:"→",c:P.arch,
      desc:"Input flows through every layer in order: embedding → attention/conv → activation → norm → ... → logits. Each layer is a matrix multiply on GPU. No gradients are computed yet — autograd just builds the computation graph."},
    loss:{label:"Loss Computation",icon:"02",c:P.hw,
      desc:"The model's output (logits) is compared to ground-truth labels via a loss function: CrossEntropyLoss for classification, MSELoss for regression, CIoU for detection. This produces a single scalar — the signal we'll backpropagate."},
    backward:{label:"Backpropagation",icon:"←",c:"#ef4444",
      desc:"PyTorch's autograd engine traverses the computation graph in reverse, applying the chain rule to compute ∂Loss/∂W for every parameter W. This is as expensive as ~2 forward passes. Gradients accumulate in .grad tensors."},
    optim:{label:"Optimizer Step",icon:"04",c:acc,
      desc:"Adam/AdamW computes momentum + variance estimates per parameter and updates W = W − lr × m̂/√v̂. Weight decay regularises by subtracting a fraction of W each step. After this, the model is slightly better — repeat for thousands of steps."},
  };
  const ph=phases[phase];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>Training vs Inference</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>Training iteratively adjusts millions of weights using gradient descent. Inference just runs the forward pass — it needs no gradients, enabling dramatic memory and speed optimisations.</p>

      {/* Phase selector */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:10}}>Training Loop — 4 Phases per Batch</div>
        <div style={{display:"flex",gap:0,borderRadius:8,overflow:"hidden",border:`1px solid ${P.bdr}`,marginBottom:14}}>
          {Object.entries(phases).map(([k,p])=>(
            <button key={k} onClick={()=>setPhase(k)} style={{
              flex:1,padding:"11px 8px",border:"none",borderRight:`1px solid ${P.bdr}`,
              background:phase===k?p.c+"20":P.sur,cursor:"pointer",transition:"all .2s",
              display:"flex",flexDirection:"column",alignItems:"center",gap:4
            }}>
              <span style={{fontSize:18}}>{p.icon}</span>
              <span style={{fontSize:9,color:phase===k?p.c:P.mut,fontWeight:600,textAlign:"center"}}>{p.label}</span>
            </button>
          ))}
        </div>
        <div style={{background:ph.c+"0c",border:`1px solid ${ph.c}35`,borderRadius:8,padding:14}}>
          <div style={{color:ph.c,fontWeight:700,fontSize:14,marginBottom:6}}>{ph.label}</div>
          <p style={{color:P.mut,fontSize:13,lineHeight:1.75,margin:0}}>{ph.desc}</p>
        </div>
      </div>

      {/* Loss curve */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:4}}>Training Loss Curve</div>
        <p style={{color:P.mut,fontSize:12,marginBottom:10}}>Train loss should decrease and generalisation gap (val − train) should stay small. A large gap = overfitting.</p>
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={lossData} margin={{top:5,right:20,bottom:20,left:10}}>
            <CartesianGrid strokeDasharray="3 3" stroke={P.bdr}/>
            <XAxis dataKey="epoch" tick={{fill:P.mut,fontSize:10}} label={{value:"Epoch",position:"insideBottom",offset:-5,fill:P.mut,fontSize:11}}/>
            <YAxis tick={{fill:P.mut,fontSize:10}} label={{value:"Loss",angle:-90,position:"insideLeft",fill:P.mut,fontSize:11}}/>
            <Tooltip contentStyle={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:8}} labelStyle={{color:P.txt}} formatter={(v)=>[v.toFixed(4)]}/>
            <Line dataKey="train" stroke={acc} strokeWidth={2} dot={false} name="Train Loss"/>
            <Line dataKey="val" stroke={P.hw} strokeWidth={2} dot={false} strokeDasharray="5 3" name="Val Loss"/>
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Train vs Infer comparison */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:14}}>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:P.arch,fontWeight:700,fontSize:14,marginBottom:10}}>Training</div>
          {["Forward + Backward passes","Stores all intermediate activations","Computes gradients for every weight","Memory: ~4× model parameter size","Batch size: fill VRAM","AMP with FP16/BF16 + FP32 master"].map((t,i)=>(
            <div key={i} style={{display:"flex",gap:6,marginBottom:5,fontSize:12,color:P.mut}}>
              <span style={{color:P.arch}}>·</span>{t}
            </div>
          ))}
        </div>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:10}}>Inference</div>
          {["Forward pass only (torch.no_grad())","No intermediate activations saved","No gradient computation","Memory: ~1× model parameter size","KV-cache for autoregressive models","INT8/INT4 quantisation possible"].map((t,i)=>(
            <div key={i} style={{display:"flex",gap:6,marginBottom:5,fontSize:12,color:P.mut}}>
              <span style={{color:acc}}>·</span>{t}
            </div>
          ))}
        </div>
      </div>

      <CodeBlock title="python — full training + inference loop" code={`import torch, torch.nn as nn

model = MyTransformer(d_model=512, n_heads=8, n_layers=6).cuda()
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)
scaler = torch.cuda.amp.GradScaler()

# ── TRAINING LOOP ───────────────────────────────────────────────
for epoch in range(num_epochs):
    model.train()  # enables dropout, BatchNorm training mode
    for x, y in train_loader:
        x, y = x.cuda(), y.cuda()
        optimizer.zero_grad()

        with torch.autocast("cuda", dtype=torch.bfloat16):
            logits = model(x)              # forward pass
            loss = nn.CrossEntropyLoss()(logits, y)

        scaler.scale(loss).backward()      # backward pass
        scaler.unscale_(optimizer)
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        scaler.step(optimizer)             # weight update
        scaler.update()

    scheduler.step()

# ── INFERENCE ──────────────────────────────────────────────────
model.eval()
with torch.inference_mode():  # ~5% faster than no_grad
    logits = model(x.cuda())
    predictions = logits.argmax(dim=-1)

# Compile for max speed (PyTorch 2+)
model = torch.compile(model, mode="max-autotune")  # first call slow; rest ~2× faster`}/>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   SECTION 5 — YOLO
═══════════════════════════════════════════════════════════════ */
const YOLOSection = () => {
  const [ct,setCt]=useState(0);
  const acc=P.yolo;

  const codes=[
    {label:"Quick Inference",code:`# pip install ultralytics
from ultralytics import YOLO

# Load pretrained YOLO11 nano (fastest, smallest)
model = YOLO("yolo11n.pt")  # auto-downloads ~2.6MB weights

# Run inference — image / URL / video / webcam
results = model("photo.jpg",
    conf=0.5,     # minimum confidence threshold
    iou=0.45,     # NMS IoU threshold
    classes=[0],  # only class 0 = person (None = all classes)
    half=True)    # FP16 on GPU for 2× speed

# Inspect results
for r in results:
    print(r.boxes.xyxy)   # [N, 4] bounding boxes
    print(r.boxes.conf)   # [N] confidence scores
    print(r.boxes.cls)    # [N] class indices
    r.show()              # display annotated image
    r.save("out.jpg")

# Real-time webcam (source=0 = first camera)
model.predict(source=0, show=True, stream=True)

# Batch inference — highly GPU efficient
results = model(["a.jpg","b.jpg","c.jpg"], batch=8, stream=True)`},
    {label:"Custom Training",code:`from ultralytics import YOLO

# Fine-tune from pretrained weights (transfer learning)
model = YOLO("yolo11s.pt")   # start from 'small' model

results = model.train(
    data="custom.yaml",    # dataset config (see below)
    epochs=150,
    imgsz=640,
    batch=16,              # reduce if VRAM OOM
    device="cuda:0",
    patience=30,           # early stopping
    lr0=0.01,
    lrf=0.01,              # final lr = lr0 * lrf
    momentum=0.937,
    weight_decay=0.0005,
    warmup_epochs=3,
    mosaic=1.0,            # paste 4 images together
    mixup=0.1,             # blend two images + labels
    hsv_h=0.015,           # hue jitter
    amp=True,              # AMP → BF16 on A100
    plots=True)            # save training curves

# custom.yaml:
# path: /data/mydata
# train: images/train
# val:   images/val
# names: {0: cat, 1: dog, 2: car}

metrics = model.val()
print(f"mAP50:    {metrics.box.map50:.3f}")
print(f"mAP50-95: {metrics.box.map:.3f}")

model.export(format="engine", half=True)  # TensorRT FP16`},
    {label:"PyTorch Architecture",code:`import torch, torch.nn as nn

# ── Simplified YOLO detection head ─────────────────────────────
class DetectHead(nn.Module):
    def __init__(self, in_ch, num_classes, num_anchors=3):
        super().__init__()
        self.nc, self.na = num_classes, num_anchors
        out = num_anchors * (5 + num_classes)  # tx,ty,tw,th,obj + nc
        self.conv = nn.Conv2d(in_ch, out, 1)

    def forward(self, x):
        B, _, H, W = x.shape
        p = self.conv(x).view(B, self.na, 5+self.nc, H, W)
        p = p.permute(0,1,3,4,2).contiguous()
        # activations
        p[..., :2] = p[..., :2].sigmoid()  # tx, ty (grid offsets)
        p[..., 4]  = p[..., 4].sigmoid()   # objectness
        p[..., 5:] = p[..., 5:].sigmoid()  # class probs
        return p

# ── Non-Maximum Suppression ─────────────────────────────────────
def nms(boxes, scores, iou_thresh=0.45):
    keep, idx = [], scores.argsort(descending=True)
    while idx.numel() > 0:
        i = idx[0].item(); keep.append(i)
        if idx.numel() == 1: break
        ious = box_iou(boxes[i:i+1], boxes[idx[1:]])[0]
        idx  = idx[1:][ious < iou_thresh]
    return keep

# ── YOLO Composite Loss ─────────────────────────────────────────
def yolo_loss(pred, target):
    # Box: CIoU loss (accounts for distance + aspect ratio + overlap)
    box = ciou_loss(pred[..., :4], target[..., :4])
    # Objectness: Binary Cross Entropy
    obj = nn.BCELoss()(pred[..., 4], target[..., 4])
    # Classification: BCE per class
    cls = nn.BCELoss()(pred[..., 5:], target[..., 5:])
    return 7.5*box + 0.5*obj + 0.5*cls`},
  ];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>YOLO — You Only Look Once</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>YOLO detects objects in a single forward pass — no region proposals, no two-stage pipeline. The GPU processes all spatial locations simultaneously, making YOLO real-time capable.</p>

      {/* Architecture SVG */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:12}}>YOLO11 Architecture: Backbone → Neck → Head</div>
        <div style={{overflowX:"auto"}}>
          <svg viewBox="0 0 720 140" style={{width:"100%",minWidth:480,height:"auto",display:"block"}}>
            <defs><marker id="arr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill={P.mut}/></marker></defs>

            {/* Backbone */}
            <rect x="8" y="10" width="185" height="120" rx="8" fill={P.arch+"18"} stroke={P.arch} strokeWidth="1.5"/>
            <text x="100" y="30" textAnchor="middle" fill={P.arch} fontSize="11" fontWeight="bold">Backbone</text>
            <text x="100" y="44" textAnchor="middle" fill={P.mut} fontSize="9">CSPDarknet / ELAN</text>
            <rect x="18" y="52" width="76" height="18" rx="4" fill={P.arch+"30"}/>
            <text x="56" y="65" textAnchor="middle" fill={P.arch} fontSize="8.5">Conv + BN + SiLU</text>
            <rect x="104" y="52" width="80" height="18" rx="4" fill={P.arch+"40"}/>
            <text x="144" y="65" textAnchor="middle" fill={P.arch} fontSize="8.5">C2f Bottleneck</text>
            <rect x="18" y="78" width="166" height="18" rx="4" fill={P.arch+"25"}/>
            <text x="101" y="91" textAnchor="middle" fill={P.arch} fontSize="8.5">SPPF (spatial pyramid pooling)</text>
            <text x="100" y="122" textAnchor="middle" fill={P.mut} fontSize="8">Feature extraction (P3/P4/P5)</text>

            {/* Arrow */}
            <line x1="195" y1="70" x2="218" y2="70" stroke={P.mut} strokeWidth="1.5" markerEnd="url(#arr)"/>

            {/* Neck */}
            <rect x="220" y="10" width="220" height="120" rx="8" fill={P.pipe+"15"} stroke={P.pipe} strokeWidth="1.5"/>
            <text x="330" y="30" textAnchor="middle" fill={P.pipe} fontSize="11" fontWeight="bold">Neck (FPN + PAN)</text>
            <text x="330" y="44" textAnchor="middle" fill={P.mut} fontSize="9">Multi-scale feature fusion</text>
            <rect x="228" y="54" width="60" height="18" rx="4" fill={P.pipe+"35"}/>
            <text x="258" y="67" textAnchor="middle" fill={P.pipe} fontSize="8.5">P3 80×80</text>
            <rect x="300" y="54" width="60" height="18" rx="4" fill={P.pipe+"45"}/>
            <text x="330" y="67" textAnchor="middle" fill={P.pipe} fontSize="8.5">P4 40×40</text>
            <rect x="372" y="54" width="60" height="18" rx="4" fill={P.pipe+"55"}/>
            <text x="402" y="67" textAnchor="middle" fill={P.pipe} fontSize="8.5">P5 20×20</text>
            <text x="330" y="95" textAnchor="middle" fill={P.mut} fontSize="8">Top-down upsample (FPN)</text>
            <text x="330" y="110" textAnchor="middle" fill={P.mut} fontSize="8">+ bottom-up (PAN) concat</text>

            {/* Arrow */}
            <line x1="442" y1="70" x2="465" y2="70" stroke={P.mut} strokeWidth="1.5" markerEnd="url(#arr)"/>

            {/* Head */}
            <rect x="468" y="10" width="245" height="120" rx="8" fill={P.hw+"15"} stroke={P.hw} strokeWidth="1.5"/>
            <text x="590" y="30" textAnchor="middle" fill={P.hw} fontSize="11" fontWeight="bold">Decoupled Detection Head</text>
            <rect x="476" y="44" width="100" height="40" rx="4" fill={P.hw+"25"} stroke={P.hw+"50"} strokeWidth="1"/>
            <text x="526" y="60" textAnchor="middle" fill={P.hw} fontSize="8.5">Box Regression</text>
            <text x="526" y="75" textAnchor="middle" fill={P.mut} fontSize="7.5">tx,ty,tw,th × 3 anchors</text>
            <rect x="588" y="44" width="116" height="40" rx="4" fill={P.hw+"35"} stroke={P.hw+"60"} strokeWidth="1"/>
            <text x="646" y="60" textAnchor="middle" fill={P.hw} fontSize="8.5">Classification</text>
            <text x="646" y="75" textAnchor="middle" fill={P.mut} fontSize="7.5">obj conf + class probs</text>
            <text x="590" y="122" textAnchor="middle" fill={P.mut} fontSize="8">per scale: 80×80 + 40×40 + 20×20 predictions</text>
          </svg>
        </div>
      </div>

      {/* Key concepts */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:14}}>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:acc,fontWeight:700,fontSize:13,marginBottom:8}}>Grid Prediction</div>
          <p style={{color:P.mut,fontSize:12,lineHeight:1.7,margin:0}}>The image is divided into S×S cells. Each cell simultaneously predicts B bounding boxes (tx,ty,tw,th) + objectness score + C class probabilities. For 640px: grids of 80×80, 40×40, 20×20.</p>
        </div>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:P.hw,fontWeight:700,fontSize:13,marginBottom:8}}>GPU Advantage</div>
          <p style={{color:P.mut,fontSize:12,lineHeight:1.7,margin:0}}>All 80×80 = 6,400 cells compute in parallel. Batch inference (16+ images) multiplies GPU utilisation. NMS is implemented as a CUDA kernel. TensorRT FP16 can reach 500+ FPS on A100.</p>
        </div>
      </div>

      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:10}}>Code Examples</div>
        <Tabs2 tabs={codes.map(c=>c.label)} active={ct} setActive={setCt} color={acc}/>
        <CodeBlock title={`python — ${codes[ct].label}`} code={codes[ct].code}/>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   SECTION 6 — TRANSFORMERS
═══════════════════════════════════════════════════════════════ */
const TransformerSection = () => {
  const [hover,setHover]=useState(null);
  const [ct,setCt]=useState(0);
  const acc=P.attn;

  const tokens=["The","GPU","speeds","up","attention"];
  const weights=[
    [0.68,0.12,0.08,0.07,0.05],
    [0.08,0.75,0.06,0.05,0.06],
    [0.09,0.18,0.52,0.10,0.11],
    [0.06,0.05,0.10,0.68,0.11],
    [0.06,0.13,0.20,0.10,0.51],
  ];

  const codes=[
    {label:"HuggingFace",code:`# pip install transformers torch
from transformers import AutoTokenizer, AutoModel, pipeline
import torch

# ── Text classification ─────────────────────────────────────────
clf = pipeline("text-classification",
    model="distilbert-base-uncased-finetuned-sst-2-english",
    device=0)   # 0 = first GPU, -1 = CPU
result = clf("GPUs make transformers blazingly fast!")
# [{'label': 'POSITIVE', 'score': 0.9998}]

# ── Text generation (GPT-style) ─────────────────────────────────
gen = pipeline("text-generation", model="gpt2", device=0)
out = gen("The transformer architecture", max_new_tokens=60,
          temperature=0.8, top_p=0.9, do_sample=True)

# ── Embeddings (BERT) ───────────────────────────────────────────
tok   = AutoTokenizer.from_pretrained("bert-base-uncased")
model = AutoModel.from_pretrained("bert-base-uncased").cuda()

inputs = tok("GPU accelerates neural networks", return_tensors="pt",
             padding=True, truncation=True).to("cuda")
with torch.no_grad():
    out = model(**inputs)

# [CLS] token embedding → sentence representation
cls_emb = out.last_hidden_state[:, 0, :]  # [1, 768]
# all tokens
all_emb = out.last_hidden_state           # [1, seq_len, 768]`},
    {label:"Attention from Scratch",code:`import torch, torch.nn as nn, torch.nn.functional as F, math

def scaled_dot_product_attention(Q, K, V, mask=None):
    """
    Attention(Q,K,V) = softmax(QKᵀ / √d_k) · V
    Q,K,V: [batch, heads, seq_len, d_k]
    """
    d_k = Q.size(-1)
    # [batch, heads, seq, seq] — this is O(n²) memory!
    scores = Q @ K.transpose(-2, -1) / math.sqrt(d_k)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = F.softmax(scores, dim=-1)   # row-wise normalise
    return weights @ V, weights            # context + weights

class MultiHeadAttention(nn.Module):
    def __init__(self, d_model=512, n_heads=8):
        super().__init__()
        assert d_model % n_heads == 0
        self.d_k, self.h = d_model // n_heads, n_heads
        self.Wq = nn.Linear(d_model, d_model, bias=False)
        self.Wk = nn.Linear(d_model, d_model, bias=False)
        self.Wv = nn.Linear(d_model, d_model, bias=False)
        self.Wo = nn.Linear(d_model, d_model, bias=False)

    def forward(self, x, mask=None):
        B, T, D = x.shape
        split = lambda w: w(x).view(B, T, self.h, self.d_k).transpose(1,2)
        Q, K, V = split(self.Wq), split(self.Wk), split(self.Wv)
        ctx, _ = scaled_dot_product_attention(Q, K, V, mask)
        ctx = ctx.transpose(1,2).contiguous().view(B, T, D)
        return self.Wo(ctx)   # [B, T, D]

class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, n_heads=8, d_ff=2048, dropout=0.1):
        super().__init__()
        self.attn  = MultiHeadAttention(d_model, n_heads)
        self.ff    = nn.Sequential(nn.Linear(d_model,d_ff),nn.GELU(),nn.Linear(d_ff,d_model))
        self.norm1 = nn.LayerNorm(d_model)
        self.norm2 = nn.LayerNorm(d_model)
        self.drop  = nn.Dropout(dropout)

    def forward(self, x, mask=None):
        x = x + self.drop(self.attn(self.norm1(x), mask))  # pre-norm
        x = x + self.drop(self.ff(self.norm2(x)))
        return x`},
    {label:"GPU Optimisation",code:`import torch, torch.nn.functional as F

# ── Flash Attention (PyTorch 2.0+) ─────────────────────────────
# Avoids materialising the full O(n²) attention matrix in VRAM.
# Fused kernel: ~10× less memory, 2–4× faster for long sequences.
out = F.scaled_dot_product_attention(Q, K, V,
    attn_mask=None,
    is_causal=True,    # causal mask for decoder (autoregressive)
    dropout_p=0.0)     # auto-selects FlashAttention backend

# ── torch.compile ───────────────────────────────────────────────
model = torch.compile(model, mode="max-autotune")
# Fuses ops, removes Python overhead; ~1.5–3× throughput gain

# ── KV Cache for autoregressive generation ─────────────────────
# Without cache: at step t, recompute K,V for all past tokens.
# With cache: store K,V from previous steps, append new token only.
class CachedAttention(nn.Module):
    def forward(self, q, k, v, cache_k=None, cache_v=None):
        if cache_k is not None:
            k = torch.cat([cache_k, k], dim=2)   # append new token
            v = torch.cat([cache_v, v], dim=2)
        out = F.scaled_dot_product_attention(q, k, v, is_causal=False)
        return out, k, v   # return updated cache

# ── Gradient checkpointing (saves memory during training) ───────
from torch.utils.checkpoint import checkpoint
def forward_layer(x): return transformer_block(x)
x = checkpoint(forward_layer, x)  # recomputes forward on backward; ~40% less memory

# ── Quantised inference (bitsandbytes) ─────────────────────────
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
cfg = BitsAndBytesConfig(load_in_4bit=True,
    bnb_4bit_compute_dtype=torch.bfloat16)
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3-8B",
    quantization_config=cfg, device_map="auto")  # 8B model in ~5 GB VRAM`},
  ];

  return (
    <div>
      <h2 style={{fontSize:26,fontWeight:800,color:P.txt,margin:"0 0 6px"}}>Transformer Architecture</h2>
      <p style={{color:P.mut,fontSize:14,lineHeight:1.7,margin:"0 0 20px",maxWidth:640}}>Transformers replaced RNNs by processing all tokens <em style={{color:acc}}>simultaneously</em> via self-attention — a structure that maps perfectly to GPU's SIMT model and Tensor Core GEMM operations.</p>

      {/* Attention heatmap */}
      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16,marginBottom:14}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:4}}>Self-Attention Heatmap — hover a row</div>
        <p style={{color:P.mut,fontSize:12,marginBottom:14}}>Each cell shows how much attention token <em style={{color:P.txt}}>i</em> (row) pays to token <em style={{color:P.txt}}>j</em> (column). Brighter = higher attention weight.</p>
        <div style={{overflowX:"auto"}}>
          <div style={{display:"inline-block"}}>
            {/* Column headers */}
            <div style={{display:"flex",marginLeft:72,marginBottom:4}}>
              {tokens.map((t,j)=>(
                <div key={j} style={{width:60,textAlign:"center",fontSize:11,fontWeight:600,
                  color:hover!==null&&hover===j?acc:P.mut,transition:"color .15s"}}>{t}</div>
              ))}
            </div>
            {/* Rows */}
            {tokens.map((rt,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",marginBottom:4}}
                onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)}>
                <div style={{width:68,textAlign:"right",paddingRight:8,fontSize:11,fontWeight:600,
                  color:hover===i?acc:P.mut,transition:"color .15s"}}>{rt}</div>
                {weights[i].map((w,j)=>(
                  <div key={j} style={{
                    width:56,height:36,margin:2,borderRadius:6,
                    display:"flex",alignItems:"center",justifyContent:"center",
                    background:`rgba(${hover===i?"244,114,182":"167,139,250"},${Math.max(0.07,w)})`,
                    border:`1px solid rgba(${hover===i?"244,114,182":"167,139,250"},0.3)`,
                    fontSize:10,color:"white",fontWeight:w>0.3?700:400,transition:"all .2s",
                    cursor:"default"
                  }}>
                    {w.toFixed(2)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Architecture diagram + why GPUs */}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:14}}>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:acc,fontWeight:700,fontSize:13,marginBottom:10}}>Transformer Block</div>
          {[
            {name:"Token Embedding + Positional Encoding",c:P.arch},
            {name:"LayerNorm",c:P.mut},
            {name:"Multi-Head Self-Attention",c:acc},
            {name:"Residual Add (skip connection)",c:P.mut},
            {name:"LayerNorm",c:P.mut},
            {name:"Feed-Forward Network (GELU)",c:P.train},
            {name:"Residual Add",c:P.mut},
          ].map((b,i)=>(
            <div key={i} style={{background:b.c+"18",border:`1px solid ${b.c}35`,borderRadius:5,padding:"5px 10px",fontSize:11,color:b.c,fontWeight:600,marginBottom:4,textAlign:"center"}}>{b.name}</div>
          ))}
          <p style={{color:P.mut,fontSize:11,marginTop:8}}>Stacked N times (GPT-4: ~120 layers).</p>
        </div>
        <div style={{flex:1,minWidth:220,background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:14}}>
          <div style={{color:P.hw,fontWeight:700,fontSize:13,marginBottom:10}}>Why GPUs Excel Here</div>
          {[
            ["QKᵀ matrix multiply","→ Tensor Core GEMM"],
            ["All heads computed in parallel","→ SIMT batch"],
            ["All tokens attend simultaneously","→ No sequential RNN step"],
            ["FlashAttention fused kernel","→ Avoids O(n²) VRAM"],
            ["KV cache in VRAM","→ Autoregressive at speed"],
            ["torch.compile kernel fusion","→ 2–3× throughput"],
          ].map(([a,b],i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7,gap:8}}>
              <span style={{fontSize:11,color:P.mut}}>{a}</span>
              <span style={{fontSize:10,color:P.hw,background:P.hw+"15",padding:"2px 7px",borderRadius:10,whiteSpace:"nowrap"}}>{b}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{background:P.card,border:`1px solid ${P.bdr}`,borderRadius:10,padding:16}}>
        <div style={{color:acc,fontWeight:700,fontSize:14,marginBottom:10}}>Code Examples</div>
        <Tabs2 tabs={codes.map(c=>c.label)} active={ct} setActive={setCt} color={acc}/>
        <CodeBlock title={`python — ${codes[ct].label}`} code={codes[ct].code}/>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════════════ */
const TABS=[
  {id:"arch",  label:"Architecture",  mark:"01", color:P.arch},
  {id:"pipe",  label:"GPU Pipeline",  mark:"02", color:P.pipe},
  {id:"hw",    label:"HW Accel",      mark:"03", color:P.hw},
  {id:"train", label:"Train vs Infer",mark:"04", color:P.train},
  {id:"yolo",  label:"YOLO",          mark:"05", color:P.yolo},
  {id:"attn",  label:"Transformers",  mark:"06", color:P.attn},
];

export default function GPUGuide() {
  const [tab,setTab]=useState("arch");
  const active=TABS.find(t=>t.id===tab);

  return (
    <div style={{background:P.bg,minHeight:"100vh",color:P.txt,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif"}}>
      {/* Header */}
      <div style={{borderBottom:`1px solid ${P.bdr}`,position:"sticky",top:0,zIndex:10,background:P.bg+"f0",backdropFilter:"blur(8px)"}}>
        <div style={{maxWidth:920,margin:"0 auto",padding:"0 16px"}}>
          <div style={{display:"flex",alignItems:"baseline",gap:10,padding:"14px 0 0"}}>
            <span style={{fontSize:18,fontWeight:800,letterSpacing:"-0.5px",color:P.txt}}>GPU &amp; AI Systems</span>
            <span style={{fontSize:11,color:P.mut}}>interactive deep dive</span>
          </div>
          <div style={{display:"flex",gap:0,overflowX:"auto",paddingBottom:0,marginTop:4}}>
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{
                padding:"9px 14px",background:"transparent",border:"none",
                borderBottom:`2px solid ${tab===t.id?t.color:"transparent"}`,
                color:tab===t.id?t.color:P.mut,
                fontWeight:tab===t.id?700:400,fontSize:13,cursor:"pointer",
                whiteSpace:"nowrap",transition:"all .15s",outline:"none"
              }}>
                <span style={{marginRight:6,fontFamily:"monospace",fontSize:10,opacity:.8}}>{t.mark}</span>{t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{maxWidth:920,margin:"0 auto",padding:"28px 16px 56px"}}>
        {tab==="arch"  && <ArchSection/>}
        {tab==="pipe"  && <PipelineSection/>}
        {tab==="hw"    && <HardwareSection/>}
        {tab==="train" && <TrainingSection/>}
        {tab==="yolo"  && <YOLOSection/>}
        {tab==="attn"  && <TransformerSection/>}
      </div>
    </div>
  );
}
