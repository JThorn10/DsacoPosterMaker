// Get references to our HTML elements
const photoUpload = document.getElementById('photoUpload');
const teamNameInput = document.getElementById('teamNameInput');
const incentiveLevelInput = document.getElementById('incentiveLevelInput');
const scaleSlider = document.getElementById('scaleSlider');
const xPosSlider = document.getElementById('xPosSlider');
const yPosSlider = document.getElementById('yPosSlider');
const downloadButton = document.getElementById('downloadButton');
const canvas = document.getElementById('posterCanvas');
const ctx = canvas.getContext('2d');

// Define poster dimensions for print quality
const posterWidth = 7200;
const posterHeight = 7200;

// Define Poster Colors
const NAME_COLOR = '#1f60ad';     // Color for Team Name Text
const INCENTIVE_COLOR = '#11b1df'; // Color for Incentive Level Text

// Set canvas dimensions
canvas.width = posterWidth;
canvas.height = posterHeight;

// Add these two lines near the top of your app.js file with the other const declarations
const photoUploadLabel = document.getElementById('photoUploadLabel');
const fileNameDisplay = document.getElementById('fileNameDisplay');

// Load the combined foreground/frame layer
const frameImage = new Image();
frameImage.src = 'foreground.png';

let userPhoto = null;
let photoScale = 0.5;
let photoX = 0;
let photoY = 0;

let frameLoaded = false;

// Define the incentive levels in an array
const incentiveLevels = ['Sterling', 'Platinum', 'Gold', 'Silver', 'Bronze', 'Yellow', 'Blue'];

// Listen for when the frame image has fully loaded
frameImage.onload = () => {
    frameLoaded = true;
    populateIncentiveLevel();
    drawPoster();
};


// Listen for a photo upload
photoUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        // Update the text to show the filename
        fileNameDisplay.textContent = file.name; 

        const reader = new FileReader();
        // ... rest of the code remains the same
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                userPhoto = img;
                photoScale = 0.5;
                scaleSlider.value = 0.5;
                xPosSlider.value = 0;
                yPosSlider.value = 0;
                photoX = 0;
                photoY = 0;
                drawPoster();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Listen for text input and scale changes
teamNameInput.addEventListener('input', drawPoster);
scaleSlider.addEventListener('input', (event) => {
    photoScale = parseFloat(event.target.value);
    drawPoster();
});
xPosSlider.addEventListener('input', (event) => {
    photoX = parseFloat(event.target.value);
    drawPoster();
});
yPosSlider.addEventListener('input', (event) => {
    photoY = parseFloat(event.target.value);
    drawPoster();
});

// Listen for download button click
downloadButton.addEventListener('click', () => {
    if (userPhoto) {
        const link = document.createElement('a');
        link.download = 'buddy-walk-poster.png';
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
    } else {
        alert('Please upload a photo first!');
    }
});

// Function to read the incentive level from the URL
function populateIncentiveLevel() {
    const urlParams = new URLSearchParams(window.location.search);
    const levelIndex = urlParams.get('level');
    
    const levelNumber = parseInt(levelIndex, 10);
    
    if (levelNumber > 0 && levelNumber <= incentiveLevels.length) {
        const incentiveLevel = incentiveLevels[levelNumber - 1];
        const fullIncentiveLevel = incentiveLevel + ' Incentive Level';
        incentiveLevelInput.value = fullIncentiveLevel.toUpperCase();
    }
}

// The main drawing function that puts all the layers together
function drawPoster() {
    if (!frameLoaded) {
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. **NEW INSTRUCTION LAYER** - Draw only if no user photo is loaded
    const frameAreaHeight = canvas.height * 0.85;

    if (!userPhoto) {
        // Draw a light grey background behind the photo area
        ctx.fillStyle = '#f0f0f0'; // Light grey background
        // The photo area is centered in the top 85% of the canvas
        const photoAreaX = (canvas.width * 0.15) / 2; // Approximate start of the visual frame
        const photoAreaY = (canvas.height - frameAreaHeight) / 2; // Adjust for the text bar at the bottom
        
        ctx.fillRect(0, 0, canvas.width, frameAreaHeight); // Fill the top 85% of the canvas

        // Draw the instruction text
        ctx.fillStyle = '#666666'; // Dark grey text
        ctx.font = '600 200px Montserrat'; 
        ctx.textAlign = 'center';
        ctx.fillText('YOUR PHOTO WILL UPLOAD HERE', canvas.width / 2, canvas.height * 0.4);
        
        ctx.font = '150px Montserrat'; 
        ctx.fillText('Use the Zoom/Position controls to fill the frame.', canvas.width / 2, canvas.height * 0.55);
    }
    
    // 2. Draw the user's photo (Draws over the instruction if userPhoto exists)
    if (userPhoto) {
        const photoAspectRatio = userPhoto.width / userPhoto.height;
        const frameAreaWidth = canvas.width;
        
        let photoDisplayWidth, photoDisplayHeight;

        if (photoAspectRatio > 1) {
            photoDisplayWidth = frameAreaWidth * photoScale;
            photoDisplayHeight = photoDisplayWidth / photoAspectRatio;
        } else {
            photoDisplayHeight = frameAreaHeight * photoScale;
            photoDisplayWidth = photoDisplayHeight * photoAspectRatio;
        }

        const photoXPos = ((canvas.width - photoDisplayWidth) / 2) + photoX;
        const photoYPos = ((frameAreaHeight - photoDisplayHeight) / 2) + photoY;
        
        ctx.drawImage(userPhoto, photoXPos, photoYPos, photoDisplayWidth, photoDisplayHeight);
    }
    
    // 3. Draw the frame image on top of everything
    ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);

    // 4. Add the team name text
    const teamName = teamNameInput.value.toUpperCase();
    if (teamName) {
        ctx.fillStyle = NAME_COLOR;
        
        let fontSize = 480; 
        let textWidth;
        const margin = 0.1;
        const availableWidth = canvas.width * (1 - margin); 

        do {
            ctx.font = `900 ${fontSize}px Montserrat`;
            textWidth = ctx.measureText(teamName).width;
            
            if (textWidth > availableWidth) {
                fontSize -= 5;
            }
        } while (textWidth > availableWidth && fontSize > 50);

        ctx.textAlign = 'center';
        ctx.fillText(teamName, canvas.width / 2, canvas.height * 0.86);
    }

    // 5. Add the incentive level text
    const incentiveLevel = incentiveLevelInput.value.toUpperCase();
    if (incentiveLevel) {
        ctx.fillStyle = INCENTIVE_COLOR;
        ctx.font = `600 295px Montserrat`; 
        ctx.textAlign = 'center';
        ctx.fillText(incentiveLevel, canvas.width / 2, canvas.height * 0.928); 
    }
}