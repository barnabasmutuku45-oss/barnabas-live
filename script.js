const sceneCamera = document.getElementById("sceneCamera");
const sceneLogo = document.getElementById("sceneLogo");
const sceneLower = document.getElementById("sceneLower");
const sceneBoth = document.getElementById("sceneBoth");
const personName = document.getElementById("personName");
const personTitle = document.getElementById("personTitle");

const displayName = document.getElementById("displayName");
const displayTitle = document.getElementById("displayTitle");

const lowerThird = document.getElementById("lowerThird");

const showLowerThird = document.getElementById("showLowerThird");

let lowerThirdVisible = false;
const logoUpload = document.getElementById("logoUpload");
const logo = document.getElementById("logo");
const toggleLogo = document.getElementById("toggleLogo");

let logoVisible = false;
const micVolume = document.getElementById("micVolume");
const muteMic = document.getElementById("muteMic");
const cameraSelect = document.getElementById("cameraSelect");
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");

const startCamera = document.getElementById("startCamera");
const capture = document.getElementById("capture");
const record = document.getElementById("record");
const stopRecord = document.getElementById("stopRecord");

let stream;
let mediaRecorder;
let recordedChunks = [];

let seconds = 0;
let timerInterval = null;
let audioTrack = null;
let isMuted = false;

// Format Timer
function formatTime(sec) {
    const hrs = String(Math.floor(sec / 3600)).padStart(2, "0");
    const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const secs = String(sec % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
}
async function loadCameras(){

    const devices = await navigator.mediaDevices.enumerateDevices();

    const cameras = devices.filter(device => device.kind === "videoinput");

    cameraSelect.innerHTML = "";

    cameras.forEach((camera,index)=>{

        const option = document.createElement("option");

        option.value = camera.deviceId;

        option.text =
            camera.label || `Camera ${index+1}`;

        cameraSelect.appendChild(option);

    });

}
// Start Camera
startCamera.addEventListener("click", async ()=>{

    try{

        if(stream){

            stream.getTracks().forEach(track=>track.stop());

        }

        stream = await navigator.mediaDevices.getUserMedia({

            video:{
                deviceId: cameraSelect.value
                    ? {exact:cameraSelect.value}
                    : undefined
            },

            audio:true

        });

        video.srcObject = stream;
        audioTrack = stream.getAudioTracks()[0];

        await loadCameras();

    }

    catch(err){

        alert(err.message);

    }

});
// Start Recording
record.addEventListener("click", () => {

    if (!stream) {
        alert("Please start the camera first.");
        return;
    }

    recordedChunks = [];

    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (event) => {

        if (event.data.size > 0) {

            recordedChunks.push(event.data);

        }

    };

    mediaRecorder.start();

    seconds = 0;

    timerInterval = setInterval(() => {

        seconds++;

        document.getElementById("timer").textContent =
            "🔴 REC " + formatTime(seconds);

    }, 1000);

});

// Stop Recording
stopRecord.addEventListener("click", () => {

    if (!mediaRecorder) return;

    mediaRecorder.stop();

    clearInterval(timerInterval);

    document.getElementById("timer").textContent = "⏹ Ready";

    mediaRecorder.onstop = () => {

        const blob = new Blob(recordedChunks, {
            type: "video/webm"
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "BarnabasRecording.webm";

        a.click();

        URL.revokeObjectURL(url);

    };

});

// Full Screen
document.getElementById("fullscreen").addEventListener("click", () => {

    if (video.requestFullscreen) {
        video.requestFullscreen();
    }

});
muteMic.addEventListener("click",()=>{

    if(!audioTrack) return;

    isMuted = !isMuted;

    audioTrack.enabled = !isMuted;

    muteMic.textContent = isMuted
        ? "🔇 Unmute Microphone"
        : "🔊 Mute Microphone";

});

micVolume.addEventListener("input",()=>{

    console.log("Microphone Volume:",micVolume.value+"%");

});
logoUpload.addEventListener("change",(event)=>{

    const file = event.target.files[0];

    if(!file) return;

    const reader = new FileReader();

    reader.onload = function(e){

        logo.src = e.target.result;

    };

    reader.readAsDataURL(file);

});
toggleLogo.addEventListener("click",()=>{

    logoVisible = !logoVisible;

    logo.style.display = logoVisible ? "block" : "none";

    toggleLogo.textContent = logoVisible
        ? "Hide Logo"
        : "Show Logo";

});
showLowerThird.addEventListener("click",()=>{

displayName.textContent = personName.value;

displayTitle.textContent = personTitle.value;

lowerThirdVisible = !lowerThirdVisible;

lowerThird.style.display =
lowerThirdVisible
? "block"
: "none";

showLowerThird.textContent =
lowerThirdVisible
? "Hide Lower Third"
: "Show Lower Third";

});