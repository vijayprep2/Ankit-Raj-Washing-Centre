const cfg = window.APP_CONFIG || {};
const configured = cfg.firebase && cfg.firebase.apiKey && !String(cfg.firebase.apiKey).includes("PASTE_");
const loginForm = document.getElementById("loginForm"), loginMessage = document.getElementById("loginMessage");
let auth, db, storage, currentContent = defaultContent();
let firebaseReady = false;
function defaultContent(){return {heroDescription:"Your local destination for vehicle washing and care in Chakia.",aboutTitle:"Your neighbourhood vehicle wash stop.",aboutDescription:"Ankit Raj Washing Centre welcomes customers for vehicle washing in Shanti Nagar Chowk, Chakia. Visit us or contact the centre for service information.",services:[{icon:"🏍️",name:"Two Wheeler Wash",description:"Exterior wash",price:"₹50"},{icon:"🚘",name:"Four Wheeler Wash",description:"Exterior wash",price:"₹300"},{icon:"🛺",name:"Three Wheeler (Auto)",description:"Vehicle wash",price:"₹80"},{icon:"💧",name:"Water Wash Only",description:"Water wash",price:"₹30"},{icon:"✨",name:"Without Polish",description:"As listed at the centre",price:"₹250"}],gallery:[{url:"assets/shop-signboard.webp",title:"Our Signboard",description:"Ankit Raj Washing Centre"},{url:"assets/shop-wash-area.webp",title:"Washing Area",description:"Our washing centre"},{url:"assets/shop-price-detail.webp",title:"Service Details",description:"Service information"}]};}
if(configured){
 try{
  const appMod=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
  const authMod=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js");
  const fsMod=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
  const stMod=await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js");
  const app=appMod.initializeApp(cfg.firebase);auth=authMod.getAuth(app);db=fsMod.getFirestore(app);storage=stMod.getStorage(app);
  window._fb={authMod,fsMod,stMod};firebaseReady=true;
 }catch(e){loginMessage.textContent="Firebase setup error. Check firebase-config.js and internet connection.";console.error(e);}
}else{loginMessage.textContent="Setup required: add Firebase settings in firebase-config.js. See README.txt.";}
loginForm.addEventListener("submit",async e=>{
 e.preventDefault(); if(!firebaseReady){loginMessage.textContent="Admin login is not connected yet. Complete Firebase setup in README.txt.";return;}
 loginMessage.textContent="Signing in…";
 try{
  const email=document.getElementById("email").value.trim(),password=document.getElementById("password").value;
  const credential=await window._fb.authMod.signInWithEmailAndPassword(auth,email,password);
  if(email.toLowerCase()!==String(cfg.adminEmail||"").toLowerCase()){await window._fb.authMod.signOut(auth);throw new Error("This account is not authorised as the site admin.");}
  document.getElementById("loginCard").classList.add("hidden");document.getElementById("dashboard").classList.remove("hidden");
  await loadContent();renderEditors();
 }catch(err){loginMessage.textContent=err.message||"Login failed. Check your details.";}
});
async function loadContent(){const {doc,getDoc}=window._fb.fsMod;const snap=await getDoc(doc(db,"siteContent","public"));if(snap.exists())currentContent={...defaultContent(),...snap.data()};else currentContent=defaultContent();fillHome();}
function fillHome(){document.getElementById("heroDescriptionInput").value=currentContent.heroDescription||"";document.getElementById("aboutTitleInput").value=currentContent.aboutTitle||"";document.getElementById("aboutDescriptionInput").value=currentContent.aboutDescription||"";}
async function save(){const {doc,setDoc}=window._fb.fsMod;await setDoc(doc(db,"siteContent","public"),currentContent,{merge:true});}
document.getElementById("saveHome").addEventListener("click",async()=>{currentContent.heroDescription=document.getElementById("heroDescriptionInput").value;currentContent.aboutTitle=document.getElementById("aboutTitleInput").value;currentContent.aboutDescription=document.getElementById("aboutDescriptionInput").value;await saveWithMessage("homeMessage","Homepage text saved.");});
function renderEditors(){
 const se=document.getElementById("serviceEditor");se.innerHTML="";currentContent.services.forEach((s,i)=>{const row=document.createElement("div");row.className="editor-row";row.innerHTML=`<input aria-label="Service name" value="${esc(s.name)}"><input aria-label="Price" value="${esc(s.price)}"><input aria-label="Description" value="${esc(s.description)}"><button class="delete-btn" type="button">Delete</button>`;row.querySelectorAll("input").forEach((inp,j)=>inp.addEventListener("input",()=>{if(j===0)s.name=inp.value;if(j===1)s.price=inp.value;if(j===2)s.description=inp.value;}));row.querySelector("button").onclick=()=>{currentContent.services.splice(i,1);renderEditors();};se.append(row);});
 const ge=document.getElementById("galleryEditor");ge.innerHTML="";currentContent.gallery.forEach((g,i)=>{const item=document.createElement("div");item.className="gallery-item";item.innerHTML=`<img src="${esc(g.url)}" alt=""><div class="fields"><input aria-label="Photo title" placeholder="Photo title" value="${esc(g.title)}"><input aria-label="Photo description" placeholder="Photo description" value="${esc(g.description)}"></div><button class="delete-btn" type="button">Delete</button>`;item.querySelectorAll("input").forEach((inp,j)=>inp.addEventListener("input",()=>{if(j===0)g.title=inp.value;else g.description=inp.value;}));item.querySelector("button").onclick=()=>{currentContent.gallery.splice(i,1);renderEditors();};ge.append(item);});
}
document.getElementById("addService").onclick=()=>{currentContent.services.push({icon:"✦",name:"New service",description:"Service details",price:"₹"});renderEditors();};
document.getElementById("saveServices").onclick=()=>saveWithMessage("serviceMessage","Services and prices saved.");
document.getElementById("uploadPhoto").onclick=async()=>{const file=document.getElementById("photoFile").files[0];if(!file){document.getElementById("galleryMessage").textContent="Choose an image first.";return;}if(!firebaseReady)return;try{const {ref,uploadBytes,getDownloadURL}=window._fb.stMod;const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");const path=`gallery/${Date.now()}-${safeName}`;const result=await uploadBytes(ref(storage,path),file);const url=await getDownloadURL(result.ref);currentContent.gallery.push({url,title:file.name.replace(/\.[^.]+$/,""),description:""});renderEditors();document.getElementById("galleryMessage").textContent="Photo uploaded. Add its description, then click Save photos & descriptions.";}catch(e){document.getElementById("galleryMessage").textContent=e.message;}};
document.getElementById("saveGallery").onclick=()=>saveWithMessage("galleryMessage","Photos and descriptions saved.");
async function saveWithMessage(id,msg){try{await save();document.getElementById(id).textContent=msg;}catch(e){document.getElementById(id).textContent="Could not save: "+e.message;}}
document.querySelectorAll(".tab").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));document.querySelectorAll(".tab-panel").forEach(p=>p.classList.add("hidden"));btn.classList.add("active");document.getElementById(btn.dataset.tab).classList.remove("hidden");});
document.getElementById("logoutBtn").onclick=async()=>{if(auth)await window._fb.authMod.signOut(auth);document.getElementById("dashboard").classList.add("hidden");document.getElementById("loginCard").classList.remove("hidden");loginForm.reset();};
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
