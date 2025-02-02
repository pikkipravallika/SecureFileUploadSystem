const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');

// Pop-up when a file is selected
fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
        alert(`You have selected: ${fileInput.files[0].name}`);
    }
});

// Handle form submission
uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (fileInput.files.length === 0) {
        alert('Please choose a file before uploading.');
        return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });

        const message = await response.text();
        if (response.ok) {
            alert(message); // File is clean
        } else {
            alert(message); // File is infected or another error occurred
        }
    } catch (err) {
        alert('An error occurred during file upload. Please try again.');
    }
});
