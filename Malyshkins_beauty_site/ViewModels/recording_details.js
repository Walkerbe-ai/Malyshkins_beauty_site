const inputs = document.querySelectorAll('input');
let userData = {};
let user = JSON.parse(localStorage.getItem('user'));
let emailCorrect = "";
inputs.forEach(input => {
    if(user){
        input.value = user[input.name];
        emailCorrect = user.Email;
    }
    userData[input.name] = input.value;
});

localStorage.setItem('userData', JSON.stringify(userData));
const savedUserData = JSON.parse(localStorage.getItem('userData'));

const selectedEmployeeId = Object.keys(JSON.parse(localStorage.getItem('selectedEmployee')))[0];
const selectedButtonsManikur = JSON.parse(localStorage.getItem('selectedButtonsManikur'));
const selectedButtonsPedikur = JSON.parse(localStorage.getItem('selectedButtonsPedikur'));
const selectedServices = { ...selectedButtonsManikur, ...selectedButtonsPedikur };
const selectedDate = localStorage.getItem('selectedDate').replace(/['"]+/g, '');

const selectedTime = localStorage.getItem('selectedTime');
fetch(`/api/findemployee?_id=${selectedEmployeeId}`)
  .then(response => {
    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }
    return response.json();
  })
  .then(userData => {
    if (userData) {
      const { Surname, Name, _id } = userData;
      document.querySelector('h2:first-of-type').textContent = `Сотрудник: ${Surname} ${Name}.`;
      
    } else {
      console.log('User not found');
    }
  })
  .catch(error => {
    console.error('Failed to fetch user data:', error);
  });
const servicesList = document.querySelector('h2:nth-of-type(4)');
let totalHours = 0;
let totalMinutes = 0;
let totalSeconds = 0;
const totalTime = document.querySelector('h2:nth-of-type(5)');
servicesList.textContent = "Услуга(и): ";
let totalPriceValue = 0; 
const totalPrice = document.querySelector('h2:nth-of-type(6)');
const serviceCosts = [];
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

Promise.all(fetchServiceDataPromises)
    .then((serviceDataArray) => {
        serviceDataArray.forEach((serviceData, index) => {
            if (serviceData) {
                const { NameService, TimeService, CostService } = serviceData;
                const lowerCaseNameService = NameService.charAt(0).toLowerCase() + NameService.slice(1);
                servicesList.textContent += `${lowerCaseNameService}`;
                if (index !== selectedServiceIds.length - 1) {
                    servicesList.textContent += ", ";
                } else {
                    servicesList.textContent += ".";
                }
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
                totalTime.textContent = `Длительность: ${formatTime(`${totalHours}:${totalMinutes}`)}`;
                serviceCosts.push(parseInt(CostService, 10));
                totalPriceValue += parseInt(CostService, 10);
                totalPrice.textContent = `Цена: ${totalPriceValue} ₽.`;
            } else {
                console.log('Service not found');
            }
        });
    })
    .catch((error) => {
        console.error('Error while fetching service data:', error);
    });

document.querySelector('h2:nth-of-type(2)').textContent = `Дата: ${selectedDate}.`;
document.querySelector('h2:nth-of-type(3)').textContent = `Время: ${selectedTime}.`;
const messageDiv = document.getElementById('message');
const submitButton = document.querySelector('.select');
submitButton.addEventListener('click', async function(event) {
    const form = document.getElementById('myForm');
    if (form.checkValidity()) {
        event.preventDefault();
        const inputs = document.querySelectorAll('input');
        let isValid = true;
        inputs.forEach(input => {
            if (!input.checkValidity()) { 
                isValid = false; 
            }
        });
        if (!isValid) {
            return; 
        }
        let userData = {};
        inputs.forEach(input => {
            userData[input.name] = input.value;
        });
        localStorage.setItem('userData', JSON.stringify(userData));
        let orderData = {};
        orderData["IdEmployee"] = selectedEmployeeId;
        orderData["DateOrder"] = selectedDate;
        orderData["StartTimeOrder"] = selectedTime;
        orderData["IdStatus"] = "66132d9ae47ad6455e35ebf9";
        let time2 = `${totalHours}:${totalMinutes}`;
        const [hours1, minutes1] = selectedTime.split(':').map(Number);
        const [hours2, minutes2] = time2.split(':').map(Number);
        let totalHours1 = hours1 + hours2;
        let totalMinutes1 = minutes1 + minutes2;
        if (totalMinutes1 >= 60) {
            totalHours1 += Math.floor(totalMinutes1 / 60);
            totalMinutes1 %= 60;
        }
        orderData["FinalTimeOrder"] = `${totalHours1.toString().padStart(2, '0')}:${totalMinutes1.toString().padStart(2, '0')}`;
        
        const requestBody = { userData, orderData, emailCorrect };
        try {
            const response = await fetch('/api/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                const errorMessage = await response.json();
                messageDiv.textContent = errorMessage.message;
                throw new Error('Failed to save order data');
            }
            else{
                const data = await response.json();
                localStorage.setItem('orderId', data.orderId);
                const requestBodyArray = selectedServiceIds.map((serviceId, index) => {
                    return { CostService: serviceCosts[index], Service: serviceId };
                });
                const fetchCatalogPromises = requestBodyArray.map(requestBody => {
                    return fetch('/api/catalog', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(requestBody)
                    });
                });
                Promise.all(fetchCatalogPromises)
                    .then(responses => {
                        const allSuccessful = responses.every(response => response.ok);
                        if(allSuccessful) {
                            alert("Вы успешно создали запись");
                            window.location.href = "confirm_order.html";
                        }
                    });
            }
    
        } catch (error) {
            console.error('Error while saving order data:', error);
        }
        
    }
});

function formatTime(timeString) {
  const parts = timeString.split(':');
  const hours = parseInt(parts[0]);
  const minutes = parseInt(parts[1]);
  let formattedTime = '';
  if (hours > 0) {
      formattedTime += `${hours} час`;
      if (hours === 1 || (hours > 20 && hours % 10 === 1)) {
          formattedTime += ' ';
      } else if (hours < 5 || hours > 20) {
          formattedTime += 'а ';
      } else {
          formattedTime += 'ов ';
      }
  }
  if (minutes > 0) {
      formattedTime += `${minutes} минут`;
      if (minutes !== 1 && minutes !== 21 && minutes !== 31 && minutes !== 41 && minutes !== 51) {
          formattedTime += ' ';
      }
  }
  return formattedTime;
}
document.addEventListener("DOMContentLoaded", function () {
    let phoneInputs = document.querySelectorAll('input[data-tel-input]');

    let getInputNumbersValue = function (input) {
        return input.value.replace(/\D/g, '');
    }

    let onPhonePaste = function (e) {
        let input = e.target,
            inputNumbersValue = getInputNumbersValue(input);
        let pasted = e.clipboardData || window.clipboardData;
        if (pasted) {
            let pastedText = pasted.getData('Text');
            if (/\D/g.test(pastedText)) {
                input.value = inputNumbersValue;
                return;
            }
        }
    }

    let onPhoneInput = function (e) {
        let input = e.target,
            inputNumbersValue = getInputNumbersValue(input),
            selectionStart = input.selectionStart,
            formattedInputValue = "";

        if (!inputNumbersValue) {
            return input.value = "";
        }

        if (input.value.length != selectionStart) {
            if (e.data && /\D/g.test(e.data)) {
                input.value = inputNumbersValue;
            }
            return;
        }

        if (["7", "8", "9"].indexOf(inputNumbersValue[0]) > -1) {
            if (inputNumbersValue[0] == "9") inputNumbersValue = "7" + inputNumbersValue;
            let firstSymbols = (inputNumbersValue[0] == "8") ? "8" : "+7";
            formattedInputValue = input.value = firstSymbols + " ";
            if (inputNumbersValue.length > 1) {
                formattedInputValue += '(' + inputNumbersValue.substring(1, 4);
            }
            if (inputNumbersValue.length >= 5) {
                formattedInputValue += ') ' + inputNumbersValue.substring(4, 7);
            }
            if (inputNumbersValue.length >= 8) {
                formattedInputValue += '-' + inputNumbersValue.substring(7, 9);
            }
            if (inputNumbersValue.length >= 10) {
                formattedInputValue += '-' + inputNumbersValue.substring(9, 11);
            }
        } else {
            formattedInputValue = '+' + inputNumbersValue.substring(0, 16);
        }
        input.value = formattedInputValue;
    }
    let onPhoneKeyDown = function (e) {
        let inputValue = e.target.value.replace(/\D/g, '');
        if (e.keyCode == 8 && inputValue.length == 1) {
            e.target.value = "";
        }
    }
    for (let phoneInput of phoneInputs) {
        phoneInput.addEventListener('keydown', onPhoneKeyDown);
        phoneInput.addEventListener('input', onPhoneInput, false);
        phoneInput.addEventListener('paste', onPhonePaste, false);
    }
})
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