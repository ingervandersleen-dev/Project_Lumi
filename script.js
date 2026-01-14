// 1. Model link
const URL = "https://teachablemachine.withgoogle.com/models/Avxe8WJ4g/";

// 2. Afbeeldingen
const images = {
  Slapende: "my_images/Slapende_Lumi.png",
  Schrikkende: "my_images/Schrikkende_Lumi.png",
  Zingende: "my_images/Zingende_Lumi.png",
};

let model, webcam, imageDiv, predictionDiv;
let status = "slapend";
let timerStart = 0;

// Muziek
let liedje = new Audio("my_sounds/Lumi_Liedje.mp3");
liedje.loop = false;

// Muziek event: reset status als liedje stopt
liedje.addEventListener("ended", () => {
  status = "slapend";
  updateImage();
});

// INIT
async function init() {
  model = await tmImage.load(URL + "model.json", URL + "metadata.json");

  imageDiv = document.getElementById("image-display");
  predictionDiv = document.getElementById("prediction");

  updateImage();

  // Webcam setup
  webcam = new tmImage.Webcam(300, 300, true);
  await webcam.setup();
  await webcam.play();
  document.getElementById("webcam-container").appendChild(webcam.canvas);

  window.requestAnimationFrame(loop);
}

// LOOP
async function loop() {
  webcam.update();
  await predict();
  window.requestAnimationFrame(loop);
}

// IMAGE & TEKST UPDATE
function updateImage() {
  switch (status) {
    case "slapend":
      imageDiv.innerHTML = `<img src="${images.Slapende}" style="width:300px;">`;
      predictionDiv.innerHTML = `<span>Lumi slaapt...</span>`;
      predictionDiv.className = "";
      break;
    case "schrikkend":
      imageDiv.innerHTML = `<img src="${images.Schrikkende}" style="width:300px;" class="img-shake">`;
      predictionDiv.innerHTML = `<span>AAHH!</span>`;
      predictionDiv.className = "shake";
      break;
    case "zingend":
      imageDiv.innerHTML = `<img src="${images.Zingende}" style="width:300px;" class="pulse">`;
      predictionDiv.innerHTML = `<span>Lumi zingt!</span>`;
      predictionDiv.className = "pulse";
      break;
  }
}

// PREDICTIE LOGICA
async function predict() {
  const prediction = await model.predict(webcam.canvas);
  const nu = Date.now();

  const ietsGezien = prediction.find(
    (p) => p.className.toLowerCase() !== "niks"
  );
  const ietsProb = ietsGezien ? ietsGezien.probability : 0;

  // SLAPEND → SCHRIKKEND
  if (status === "slapend" && ietsProb > 0.8) {
    status = "schrikkend";
    timerStart = nu;
    updateImage();
  }
  // SCHRIKKEND → ZINGEND
  else if (status === "schrikkend" && nu - timerStart > 3000) {
    status = "zingend";
    updateImage();

    if (liedje.paused) {
      liedje.play();
    }
  }
}

// START
init();
