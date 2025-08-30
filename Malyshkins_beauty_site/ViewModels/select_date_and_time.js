localStorage.removeItem('selectedTime');
let currentMonthOffset = 0;
let currentYear;
let currentMonth;

function generateCalendar() {
    const container = document.getElementById("calendar-container");
    const currentDate = new Date();
    currentDate.setMonth(currentDate.getMonth() + currentMonthOffset);
    let currentYear = currentDate.getFullYear();
    let currentMonth = currentDate.getMonth();
    const nextMonth = (currentMonth === 11) ? 0 : currentMonth + 1;
    const nextYear = (currentMonth === 11) ? currentYear + 1 : currentYear;

    const months = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
    const daysOfWeek = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    const monthName = months[currentMonth];
    const nextMonthName = months[nextMonth];
    const daysInMonth = new Date(nextYear, nextMonth, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    let selectedDate = JSON.parse(localStorage.getItem('selectedDate'));
    if (!selectedDate) {
        const currentDate = new Date();
        selectedDate = `${currentDate.getDate().toString().padStart(2, '0')}.${(currentDate.getMonth() + 1).toString().padStart(2, '0')}.${currentDate.getFullYear()}`;
        localStorage.setItem('selectedDate', JSON.stringify(selectedDate));
    }

    let html = `<div class="month-navigation">
    <button onclick="showPreviousMonth()" class="arrow">&#9668;</button>
    <h3>${monthName} ${currentYear} - ${nextMonthName} ${nextYear}</h3>
    <button onclick="showNextMonth()" class="arrow">&#9658;</button>
  </div>`;

    html += "<table>";
    html += "<tr>";
    for (let i = 0; i < 7; i++) {
        html += `<th>${daysOfWeek[i]}</th>`;
    }
    html += "</tr>";

    let dayCount = 1;

    for (let i = 0; i < 6; i++) {
        html += "<tr>";
        for (let j = 0; j < 7; j++) {
            if (i === 0 && j < firstDayOfMonth - 1) {
                html += `<td class="calendar-day"></td>`;
            } else if (dayCount <= daysInMonth) {
                const currentDateOfMonth = new Date(currentYear, currentMonth, dayCount);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const nextMonthDate = new Date();
                nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
                nextMonthDate.setHours(0, 0, 0, 0);
                if (currentDateOfMonth >= today && currentDateOfMonth <= nextMonthDate) {
                    const formattedDate = `${dayCount < 10 ? '0' : ''}${dayCount}.${currentMonth < 9 ? '0' : ''}${currentMonth + 1}.${currentYear}`;
                    const isSelected = selectedDate === formattedDate;
                    html += `<td class="calendar-day ${isSelected ? 'selected' : ''}">${dayCount}</td>`;
                } else {
                    html += `<td class="calendar-day disabled-day">${dayCount}</td>`;
                }
                dayCount++;
            }
        }
        html += "</tr>";
    }
    html += "</table>";
    container.innerHTML = html;
    let buttonsClear = false;
    generateTimeButtons(selectedDate,buttonsClear); 
    addDateClickEventListeners(currentYear, currentMonth, currentMonthOffset);
    const selectedDayElement = container.querySelector(`.calendar-day.selected`);
    if (selectedDayElement) {
        selectedDayElement.classList.add('selected');
    }
    
    
}
function addDateClickEventListeners(year, month, monthOffset) {
    const days = document.querySelectorAll('.calendar-day');
    days.forEach(day => {
        day.addEventListener('click', () => {
            if (!day.classList.contains('disabled-day')) {
                const selectedDate = day.textContent;
                const selectedMonth = month + 1;
                const formattedDate = `${selectedDate < 10 ? '0' : ''}${selectedDate}.${selectedMonth < 10 ? '0' : ''}${selectedMonth}.${year}`;
                const isSelected = day.classList.contains('selected');
                document.querySelectorAll('.calendar-day').forEach(day => {
                    day.classList.remove('selected');
                });
                if (!isSelected) {
                    day.classList.add('selected');
                    localStorage.setItem('selectedDate', JSON.stringify(formattedDate));
                    let buttonsClear = false;
                    generateTimeButtons(formattedDate,buttonsClear); 
                } else {
                    localStorage.removeItem('selectedDate');
                    let buttonsClear = true;
                    generateTimeButtons(formattedDate,buttonsClear); 
                }
            }
        });
    });
}

function showPreviousMonth() {
    if (currentMonthOffset > 0) {
        currentMonthOffset--;
        generateCalendar();
    }
}

function showNextMonth() {
    currentMonthOffset++;
    generateCalendar();
}

generateCalendar();
const selectedButtonsManikur = JSON.parse(localStorage.getItem('selectedButtonsManikur'));
const selectedButtonsPedikur = JSON.parse(localStorage.getItem('selectedButtonsPedikur'));
const selectedServices = { ...selectedButtonsManikur, ...selectedButtonsPedikur };
const selectedServiceIds = Object.keys(selectedServices);
const fetchServiceData = async (serviceId) => {
    try {
        const response = await fetch(`/api/findservice?_id=${serviceId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch service data');
        }
        return response.json();
    } catch (error) {
        console.error('Failed to fetch service data:', error);
        return null;
    }
};
const fetchServiceDataPromises = selectedServiceIds.map(fetchServiceData);
let totalHours = 0;
let totalMinutes = 0;
let totalSeconds = 0;
let duration = "";
Promise.all(fetchServiceDataPromises)
    .then((serviceDataArray) => {
        serviceDataArray.forEach((serviceData, index) => {
            if (serviceData) {
                const {TimeService} = serviceData;
                const [hours, minutes, seconds] = TimeService.split(':').map(Number);
                totalHours += hours;
                totalMinutes += minutes;
                totalSeconds += seconds;
                if (totalSeconds >= 60) {
                    totalMinutes += Math.floor(totalSeconds / 60);
                    totalSeconds %= 60;
                }
                if (totalMinutes >= 60) {
                    totalHours += Math.floor(totalMinutes / 60);
                    totalMinutes %= 60;
                }
                duration = `${totalHours}:${totalMinutes}`;
            } else {
                console.log('Service not found');
            }
        });
    })
    .catch((error) => {
        console.error('Error while fetching service data:', error);
    });
let employeeId = Object.keys(JSON.parse(localStorage.getItem('selectedEmployee')))[0];
async function generateTimeButtons(selectedDate,buttonsClear) {
    const response = await fetch(`/api/orders?selectedDate=${selectedDate}`);
    const orders = await response.json();
    const subtractedTime = subtractTime("20:45", duration);
    const buttons = [];
    const currentDate = new Date();
    const currentHour = currentDate.getHours();
    const currentMinutes = currentDate.getMinutes();
    const [selectedDay, selectedMonth, selectedYear] = selectedDate.split('.');
    const selectedDateObj = new Date(selectedYear, selectedMonth - 1, selectedDay);
    let latestEndTime = "00:00";
    orders.forEach(order => {
        if (order.orderData.DateOrder === selectedDate && order.orderData.StartTimeOrder > latestEndTime) {
            latestEndTime = order.orderData.StartTimeOrder;
        }
    });
    const subtractedTime2 = subtractTime(latestEndTime, duration);
    for (let hour = 9; hour <= 20; hour++) {
        for (let minutes = 0; minutes < 60; minutes += 15) {
            if (selectedDateObj.getTime() === new Date().setHours(0, 0, 0, 0) && (hour < currentHour || (hour === currentHour && minutes < currentMinutes))) {
                continue;
            }
            const time = `${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            
            let isDateMatched = orders.some(order =>
                (order.orderData.DateOrder === selectedDate &&
                order.orderData.IdEmployee === employeeId &&
                time >= order.orderData.StartTimeOrder &&
                time <= order.orderData.FinalTimeOrder) ||
                time > subtractedTime 
            );
            if(!isDateMatched) {
                const button = document.createElement("button");
                button.style.backgroundColor = 'transparent';
                button.style.borderColor = '#FF707070';
                button.style.fontFamily = 'Times New Roman';
                button.style.margin = '0.5vmax';
                button.style.borderRadius = '0.5vmax';
                button.style.textAlign = 'center';
                button.style.fontSize = '2vmax';
                button.textContent = time;
                const selectedTime = localStorage.getItem('selectedTime');
                if (selectedTime === time) {
                    button.style.backgroundColor = 'white'; 
                }
    
                button.addEventListener('click', () => {
                    const selectedTime = localStorage.getItem('selectedTime');
                    if (selectedTime === time) {
                        localStorage.removeItem('selectedTime');
                        button.style.backgroundColor = 'transparent';
                    } else {
                        localStorage.setItem('selectedTime', time);
                        buttons.forEach(btn => {
                            btn.style.backgroundColor = 'transparent';
                        });
                        button.style.backgroundColor = 'white';
                    }
                });
    
                buttons.push(button);
            }
        }
    }
    if(!buttonsClear){
        updateButtonsContainer(buttons); 
        
    }
    else{
        const buttons = [];
        updateButtonsContainer(buttons);
    }
    
}

function subtractTime(timeString, timeToSubtract) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const [hoursToSubtract, minutesToSubtract] = timeToSubtract.split(':').map(Number);

    const originalTimeInMinutes = hours * 60 + minutes;
    const subtractedTimeInMinutes = hoursToSubtract * 60 + minutesToSubtract;

    const newTimeInMinutes = originalTimeInMinutes - subtractedTimeInMinutes;

    const newHours = Math.floor(newTimeInMinutes / 60);
    const newMinutes = newTimeInMinutes % 60;

    const newTimeString = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`;

    return newTimeString;
}

function updateButtonsContainer(buttons) {
    const buttonsContainer = document.getElementById("buttons-container");
    const error = document.getElementsByClassName("error")[0];
    buttonsContainer.innerHTML = "";
    buttons.forEach(button => {
        buttonsContainer.appendChild(button);
    });
    if(buttons.length === 0) {
        error.style.display = 'block';
    }
    else{ error.style.display = 'none';}
}

function onSelectDate(selectedDate) {
    generateTimeButtons(selectedDate);
}

function getCurrentDate() {
    const currentDate = new Date();
    return `${currentDate.getDate().toString().padStart(2, '0')}.${(currentDate.getMonth() + 1).toString().padStart(2, '0')}.${currentDate.getFullYear()}`;
}

generateCalendar();

const selectButton = document.querySelector('.select');
selectButton.addEventListener('click', function(event) {
    let selectedDate = JSON.parse(localStorage.getItem('selectedDate')) || {};
    let selectedTime = localStorage.getItem('selectedTime') || {};
    if(Object.keys(selectedDate).length > 0 && Object.keys(selectedTime).length > 0) {
      window.location.href = "recording_details.html";
    }
    else {
      alert("Дата или время не выбрано");
    }
});
function toggleProfilePopup() {
    var popup = document.getElementById("profilePopup");
    popup.style.display = "block";
    let user = JSON.parse(localStorage.getItem('user'));
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
    }
    else{
        let btnGetRole = document.getElementById('btnGetRole');
        let btnHistoryOrder = document.getElementById('btnHistoryOrder');
        let inline = document.getElementsByClassName('inline')[0];
        popup.removeChild(btnGetRole);
        popup.removeChild(btnHistoryOrder);
        popup.removeChild(inline);
    }
}
function logout() {
    document.getElementById("name").innerText = "";
    localStorage.removeItem('user');
    window.location.href = "index.html";
}

function closeModal(){
    var popup = document.getElementById("profilePopup");
    popup.style.display = "none";
}

async function getRole(){
    var popup = document.getElementById("profilePopup");
    let user = JSON.parse(localStorage.getItem('user'));
    let User = user._id;
    let Status = user.Status;
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
        if (popup.style.display === "block") {
            popup.style.display = "none";
        } else {
            popup.style.display = "block";
        }
        const response = await fetch('/api/addgetrole', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({User,Status})
        });
        
    }
}
async function historyOrder(){
    window.location.href = "client_panel.html";
}
