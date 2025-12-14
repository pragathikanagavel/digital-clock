function updateTime() {
    const now = new Date();

    // Update time
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();

    // Add leading zero if needed
    hours = hours < 10 ? "0" + hours : hours;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    seconds = seconds < 10 ? "0" + seconds : seconds;

    const currentTime = `${hours}:${minutes}:${seconds}`;
    document.getElementById("time").innerText = currentTime;

    // Update day
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = days[now.getDay()];
    document.getElementById("day").innerText = dayName;

    // Update date
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    const date = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
    document.getElementById("date").innerText = date;
}

function updateBackgroundByTemp(temp) {
    const body = document.body;
    
    if (temp <= 15) {
        // Cool - blue
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    } else if (temp > 15 && temp <= 25) {
        // Warm - mustard yellow
        body.style.background = 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)';
    } else {
        // Hot - orangish yellow
        body.style.background = 'linear-gradient(135deg, #ff6a00 0%, #ee0979 100%)';
    }
}

function getWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                // Using Open-Meteo API (free, no API key required)
                fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)
                    .then(response => {
                        if (!response.ok) throw new Error('Weather API error');
                        return response.json();
                    })
                    .then(data => {
                        const temp = Math.round(data.current_weather.temperature);
                        
                        document.getElementById("temperature").innerText = `${temp}°C`;
                        
                        // Get location name using reverse geocoding
                        fetch(`https://geocode.maps.co/reverse?lat=${lat}&lon=${lon}`)
                            .then(res => res.json())
                            .then(geoData => {
                                const location = geoData.address.city || geoData.address.town || geoData.address.village || 'Your Location';
                                document.getElementById("location").innerText = location;
                            })
                            .catch(() => {
                                document.getElementById("location").innerText = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
                            });
                        
                        updateBackgroundByTemp(temp);
                    })
                    .catch(error => {
                        console.error('Error fetching weather:', error);
                        document.getElementById("temperature").innerText = 'Unable to load weather';
                        document.getElementById("location").innerText = 'Check console for errors';
                    });
            },
            error => {
                console.error('Error getting location:', error);
                document.getElementById("temperature").innerText = 'Allow location access';
                document.getElementById("location").innerText = 'to see temperature';
            }
        );
    } else {
        document.getElementById("temperature").innerText = 'Geolocation not supported';
        document.getElementById("location").innerText = 'by your browser';
    }
}

// Update time every second
setInterval(updateTime, 1000);

// Call once immediately
updateTime();

// Get weather on page load and update every 10 minutes
getWeather();
setInterval(getWeather, 600000);
