// ========================================
// ROAD TRIP PLANNER - MULTI-PAGE SCRIPT
// ========================================

// ========================================
// SLIDESHOW FUNCTIONALITY (index.html)
// ========================================

/*
   SLIDESHOW FUNCTIONALITY:
   - Automatically rotates through 5 hero images
   - Changes image every 6 seconds
   - Smooth fade transitions between images
   - Loops continuously
*/

// Slideshow Configuration
const SLIDESHOW_CONFIG = {
    IMAGES: [
        'images/hero1.jpeg',
        'images/hero2.jpeg',
        'images/hero3.jpeg',
        'images/hero4.jpeg',
        'images/hero5.jpeg'
    ],
    INTERVAL_MS: 6000  // Change image every 6 seconds
};

let currentSlideIndex = 0;

// Initialize slideshow when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeSlideshow();
    setupTripPlanner();
});

/**
 * Initialize the slideshow (only runs on index.html)
 * Sets up automatic image rotation
 */
function initializeSlideshow() {
    // Check if slideshow exists on this page
    const slides = document.querySelectorAll('.hero__slide');
    if (slides.length === 0) return;
    
    // Start automatic slideshow
    setInterval(nextSlide, SLIDESHOW_CONFIG.INTERVAL_MS);
}

/**
 * Move to the next slide
 * Updates the active slide class with fade transition
 */
function nextSlide() {
    // Get all slideshow slides
    const slides = document.querySelectorAll('.hero__slide');
    
    if (slides.length === 0) return;
    
    // Remove active class from current slide
    slides[currentSlideIndex].classList.remove('hero__slide--active');
    
    // Move to next slide index
    currentSlideIndex = (currentSlideIndex + 1) % slides.length;
    
    // Add active class to new slide (CSS transition handles the fade)
    slides[currentSlideIndex].classList.add('hero__slide--active');
}

// ========================================
// TRIP PLANNER FUNCTIONALITY (planner.html)
// ========================================

// ========================================
// MOCK DATA GENERATOR
// ========================================

/**
 * Generate mock route scores based on distance and travel style
 */
function generateRouteScores(distance, travelStyle) {
    // Scoring logic varies by travel style
    let scenicScore, efficiencyScore, adventureScore;
    
    if (travelStyle === 'national-parks') {
        scenicScore = Math.min(100, 70 + Math.floor(Math.random() * 30));
        adventureScore = Math.min(100, 80 + Math.floor(Math.random() * 20));
        efficiencyScore = Math.max(40, 70 - Math.floor(distance / 50));
    } else if (travelStyle === 'photography') {
        scenicScore = Math.min(100, 85 + Math.floor(Math.random() * 15));
        adventureScore = Math.min(100, 70 + Math.floor(Math.random() * 30));
        efficiencyScore = Math.max(30, 60 - Math.floor(distance / 40));
    } else if (travelStyle === 'luxury') {
        scenicScore = Math.min(100, 75 + Math.floor(Math.random() * 25));
        adventureScore = Math.min(100, 60 + Math.floor(Math.random() * 25));
        efficiencyScore = Math.min(100, 75 + Math.floor(Math.random() * 25));
    } else if (travelStyle === 'family-trip') {
        scenicScore = Math.min(100, 65 + Math.floor(Math.random() * 25));
        adventureScore = Math.min(100, 70 + Math.floor(Math.random() * 30));
        efficiencyScore = Math.min(100, 70 + Math.floor(Math.random() * 20));
    } else if (travelStyle === 'budget-friendly') {
        scenicScore = Math.min(100, 60 + Math.floor(Math.random() * 30));
        adventureScore = Math.min(100, 75 + Math.floor(Math.random() * 25));
        efficiencyScore = Math.min(100, 80 + Math.floor(Math.random() * 20));
    } else {
        scenicScore = Math.min(100, 70 + Math.floor(Math.random() * 30));
        adventureScore = Math.min(100, 75 + Math.floor(Math.random() * 25));
        efficiencyScore = Math.min(100, 70 + Math.floor(Math.random() * 20));
    }
    
    const overallScore = Math.round((scenicScore + adventureScore + efficiencyScore) / 3);
    
    return {
        scenic: scenicScore,
        efficiency: efficiencyScore,
        adventure: adventureScore,
        overall: overallScore
    };
}

/**
 * Classify trip based on distance and travel style
 */
function classifyTrip(distance, drivingDays, travelStyle) {
    if (travelStyle === 'national-parks' || travelStyle === 'photography') {
        return 'Scenic Drive';
    } else if (travelStyle === 'adventure') {
        return 'Adventure Trip';
    } else if (distance < 500) {
        return 'Fast Transit Route';
    } else if (travelStyle === 'budget-friendly') {
        return 'Budget Adventure';
    } else if (travelStyle === 'luxury') {
        return 'Premium Journey';
    }
    return 'Road Trip';
}

/**
 * Generate cost estimation based on distance and days
 */
function generateCostEstimation(distance, drivingDays, travelStyle) {
    // Mock cost calculations
    const avgFuelPrice = 3.50; // $ per gallon
    const avgMPG = 25; // miles per gallon
    const fuelCost = Math.round((distance / avgMPG) * avgFuelPrice);
    
    // Food cost per day based on travel style
    let foodPerDay = 50;
    if (travelStyle === 'luxury') foodPerDay = 120;
    else if (travelStyle === 'family-trip') foodPerDay = 80;
    else if (travelStyle === 'budget-friendly') foodPerDay = 35;
    const foodCost = foodPerDay * drivingDays;
    
    // Lodging cost per night based on travel style
    let lodgingPerNight = 100;
    if (travelStyle === 'luxury') lodgingPerNight = 250;
    else if (travelStyle === 'family-trip') lodgingPerNight = 120;
    else if (travelStyle === 'budget-friendly') lodgingPerNight = 60;
    const lodgingCost = lodgingPerNight * (drivingDays - 1); // nights = days - 1
    
    const totalCost = fuelCost + foodCost + lodgingCost;
    
    return {
        fuel: fuelCost,
        food: foodCost,
        lodging: lodgingCost,
        total: totalCost,
        perDay: Math.round(totalCost / drivingDays)
    };
}

/**
 * Categorize stops by type
 */
function categorizStops(stops) {
    const categorized = {
        parks: [],
        cities: [],
        scenic: []
    };
    
    stops.forEach(stop => {
        if (stop.includes('National Park') || stop.includes('Park,') || 
            stop.includes('Canyon') || stop.includes('Monument')) {
            categorized.parks.push({ name: stop, type: 'park', icon: '🏞️' });
        } else if (stop.includes('Valley') || stop.includes('Bend') || 
                   stop.includes('Mountain') || stop.includes('Canyon')) {
            categorized.scenic.push({ name: stop, type: 'scenic', icon: '🌄' });
        } else {
            categorized.cities.push({ name: stop, type: 'city', icon: '🏙️' });
        }
    });
    
    return categorized;
}

/**
 * Generate mock route data based on user input
 * Creates consistent, realistic mock data for MVP
 */
function generateMockRoute(startLocation, destination, travelStyle) {
    // Generate consistent but variable mock data
    const baseDistance = Math.floor(Math.random() * 2000) + 800; // 800-2800 miles
    const timePerMile = 0.015; // roughly 1 hour per 67 miles
    const drivingHours = Math.round(baseDistance * timePerMile);
    const drivingDays = Math.ceil(drivingHours / 8); // Assuming 8 hours driving per day
    
    // Select stops based on travel style
    let recommendedStops = [];
    if (travelStyle === 'national-parks') {
        recommendedStops = ['Grand Canyon, AZ', 'Zion National Park, UT', 'Yellowstone National Park, WY', 'Great Smoky Mountains National Park, TN'];
    } else if (travelStyle === 'photography') {
        recommendedStops = ['Monument Valley, AZ', 'Antelope Canyon, AZ', 'Horseshoe Bend, AZ', 'Wave Rock, AZ'];
    } else if (travelStyle === 'family-trip') {
        recommendedStops = ['Disneyland, CA', 'Denver, CO', 'Nashville, TN', 'St. Louis, MO'];
    } else if (travelStyle === 'luxury') {
        recommendedStops = ['Sedona, AZ', 'Napa Valley, CA', 'Charleston, SC', 'Miami, FL'];
    } else if (travelStyle === 'budget-friendly') {
        recommendedStops = ['Carlsbad Caverns, NM', 'Route 66, AZ', 'Memphis, TN', 'Nashville, TN'];
    } else {
        recommendedStops = ['Denver, CO', 'Salt Lake City, UT', 'Las Vegas, NV', 'San Francisco, CA'];
    }
    
    // Generate all data elements
    const scores = generateRouteScores(baseDistance, travelStyle);
    const classification = classifyTrip(baseDistance, drivingDays, travelStyle);
    const costs = generateCostEstimation(baseDistance, drivingDays, travelStyle);
    const stops = categorizStops(recommendedStops);
    
    return {
        startLocation: startLocation,
        destination: destination,
        distance: baseDistance,
        drivingTime: drivingHours,
        estimatedDays: drivingDays,
        travelStyle: travelStyle,
        recommendedStops: recommendedStops,
        scores: scores,
        classification: classification,
        costs: costs,
        categorizedStops: stops,
        highlights: `Experience the freedom of the open road with ${drivingDays} days of unforgettable adventure.`
    };
}

/**
 * Render route result as a polished card component with data analytics
 */
function renderRouteResult(route) {
    // Helper function to render score bars
    const renderScoreBars = (scores) => `
        <div class="scores-grid">
            <div class="score-item">
                <div class="score-label">Scenic</div>
                <div class="score-bar">
                    <div class="score-bar__fill" style="width: ${scores.scenic}%; background: linear-gradient(90deg, #ff6b35, #ffa500);"></div>
                </div>
                <div class="score-value">${scores.scenic}</div>
            </div>
            <div class="score-item">
                <div class="score-label">Efficiency</div>
                <div class="score-bar">
                    <div class="score-bar__fill" style="width: ${scores.efficiency}%; background: linear-gradient(90deg, #4a9eff, #7bb8ff);"></div>
                </div>
                <div class="score-value">${scores.efficiency}</div>
            </div>
            <div class="score-item">
                <div class="score-label">Adventure</div>
                <div class="score-bar">
                    <div class="score-bar__fill" style="width: ${scores.adventure}%; background: linear-gradient(90deg, #52d273, #7bee9b);"></div>
                </div>
                <div class="score-value">${scores.adventure}</div>
            </div>
            <div class="score-item score-item--overall">
                <div class="score-label">Overall</div>
                <div class="score-overall">${scores.overall}</div>
                <div class="score-badge">/ 100</div>
            </div>
        </div>
    `;
    
    // Helper function to render cost breakdown
    const renderCostBreakdown = (costs) => `
        <div class="cost-breakdown">
            <div class="cost-item">
                <span class="cost-label">🛢️ Fuel</span>
                <span class="cost-value">$${costs.fuel}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">🍽️ Food</span>
                <span class="cost-value">$${costs.food}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">🏨 Lodging</span>
                <span class="cost-value">$${costs.lodging}</span>
            </div>
            <div class="cost-item cost-item--total">
                <span class="cost-label">Total</span>
                <span class="cost-value-total">$${costs.total}</span>
            </div>
            <div class="cost-per-day">
                <span>≈ $${costs.perDay}/day</span>
            </div>
        </div>
    `;
    
    // Helper function to render categorized stops
    const renderCategorizedStops = (stops) => {
        let html = '';
        
        if (stops.parks.length > 0) {
            html += '<div class="stops-category">';
            html += '<div class="stops-category__title">National Parks & Scenic Spots</div>';
            html += '<div class="stops-list-compact">';
            stops.parks.forEach(stop => {
                html += `<div class="stop-tag">${stop.icon} ${stop.name}</div>`;
            });
            html += '</div></div>';
        }
        
        if (stops.scenic.length > 0) {
            html += '<div class="stops-category">';
            html += '<div class="stops-category__title">Scenic Highlights</div>';
            html += '<div class="stops-list-compact">';
            stops.scenic.forEach(stop => {
                html += `<div class="stop-tag stop-tag--scenic">${stop.icon} ${stop.name}</div>`;
            });
            html += '</div></div>';
        }
        
        if (stops.cities.length > 0) {
            html += '<div class="stops-category">';
            html += '<div class="stops-category__title">Major Cities</div>';
            html += '<div class="stops-list-compact">';
            stops.cities.forEach(stop => {
                html += `<div class="stop-tag stop-tag--city">${stop.icon} ${stop.name}</div>`;
            });
            html += '</div></div>';
        }
        
        return html;
    };
    
    const resultHTML = `
        <div class="trip-planner__result-card">
            <!-- Header Section -->
            <div class="result-card__header">
                <div class="header-top">
                    <h3 class="result-card__title">Your Route Summary</h3>
                    <span class="trip-classification">${route.classification}</span>
                </div>
                <p class="result-card__travel-style">${route.travelStyle.charAt(0).toUpperCase() + route.travelStyle.slice(1).replace('-', ' ')} Adventure</p>
            </div>
            
            <!-- Route Endpoints Section -->
            <div class="result-card__section">
                <div class="section__title">Route Overview</div>
                <div class="result-card__route-info">
                    <div class="route-info__item">
                        <span class="route-info__label">Starting From</span>
                        <span class="route-info__value">${route.startLocation}</span>
                    </div>
                    <div class="route-info__arrow">→</div>
                    <div class="route-info__item">
                        <span class="route-info__label">Destination</span>
                        <span class="route-info__value">${route.destination}</span>
                    </div>
                </div>
            </div>
            
            <!-- Key Metrics Section -->
            <div class="result-card__section">
                <div class="section__title">Trip Details</div>
                <div class="result-card__stats">
                    <div class="stat-item">
                        <span class="stat-item__label">Total Distance</span>
                        <span class="stat-item__value">${route.distance.toLocaleString()} <span class="stat-item__unit">mi</span></span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-item__label">Driving Time</span>
                        <span class="stat-item__value">${route.drivingTime} <span class="stat-item__unit">hrs</span></span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-item__label">Estimated Duration</span>
                        <span class="stat-item__value">${route.estimatedDays} <span class="stat-item__unit">days</span></span>
                    </div>
                </div>
            </div>
            
            <!-- Route Scores Section -->
            <div class="result-card__section">
                <div class="section__title">Route Analytics</div>
                ${renderScoreBars(route.scores)}
            </div>
            
            <!-- Cost Estimation Section -->
            <div class="result-card__section">
                <div class="section__title">Cost Estimation</div>
                ${renderCostBreakdown(route.costs)}
            </div>
            
            <!-- Categorized Stops Section -->
            <div class="result-card__section">
                <div class="section__title">Recommended Stops</div>
                <p class="section__description">Explore these destinations along your route</p>
                ${renderCategorizedStops(route.categorizedStops)}
            </div>
            
            <!-- Footer Section -->
            <div class="result-card__section result-card__footer">
                <p class="result-card__highlight">✨ ${route.highlights}</p>
            </div>
        </div>
    `;
    
    return resultHTML;
}

/**
 * Setup Trip Planner form functionality
 * Runs on index.html when user interacts with the form
 */
function setupTripPlanner() {
    const generateBtn = document.getElementById('generateRouteBtn');
    const routeMessage = document.getElementById('routeMessage');
    const startLocationInput = document.getElementById('startLocation');
    const destinationInput = document.getElementById('destination');
    const travelStyleSelect = document.getElementById('travelStyle');
    
    // Only run if these elements exist
    if (!generateBtn || !routeMessage) return;
    
    generateBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Get form values
        const startLocation = startLocationInput.value.trim();
        const destination = destinationInput.value.trim();
        const travelStyle = travelStyleSelect.value;
        
        // Validate form
        if (!startLocation) {
            showError(routeMessage, 'Please enter a start location.');
            startLocationInput.focus();
            return;
        }
        
        if (!destination) {
            showError(routeMessage, 'Please enter a destination.');
            destinationInput.focus();
            return;
        }
        
        if (!travelStyle) {
            showError(routeMessage, 'Please select a travel style.');
            travelStyleSelect.focus();
            return;
        }
        
        // Show loading state
        showLoading(generateBtn, routeMessage);
        
        // Simulate API processing with 1.5 second delay
        setTimeout(() => {
            // Generate mock route
            const route = generateMockRoute(startLocation, destination, travelStyle);
            
            // Render result
            const resultHTML = renderRouteResult(route);
            routeMessage.innerHTML = resultHTML;
            routeMessage.classList.add('route-result-active');
            routeMessage.classList.remove('route-loading');
            
            // Re-enable button
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Route';
            generateBtn.classList.remove('btn-loading');
            
            // Smooth scroll to results
            setTimeout(() => {
                routeMessage.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
            
            console.log('🗺️ Route generated:', route);
        }, 1500);
    });
}

/**
 * Show loading state for route generation
 */
function showLoading(button, messageContainer) {
    // Clear previous message
    messageContainer.innerHTML = '';
    messageContainer.classList.remove('route-result-active');
    messageContainer.classList.add('route-loading');
    
    // Disable button and show loading state
    button.disabled = true;
    button.classList.add('btn-loading');
    button.textContent = '⏳ Generating route…';
    
    // Show loading message container
    const loadingHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p class="loading-text">Mapping your journey...</p>
        </div>
    `;
    messageContainer.innerHTML = loadingHTML;
}

/**
 * Show error message in result container
 */
function showError(container, message) {
    container.innerHTML = `<div class="trip-planner__error">${message}</div>`;
    container.classList.remove('route-result-active');
}
