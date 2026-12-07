document.addEventListener('DOMContentLoaded', function () {
  // 1. Scroll-To-Top Button
  const scrollBtn = document.getElementById('scrollTopBtn');
  if (scrollBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 250) {
        scrollBtn.style.display = 'flex';
      } else {
        scrollBtn.style.display = 'none';
      }
    });

    scrollBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Home Destination Slider (4 Destinations)
  const slides = document.querySelectorAll('.carousel-slide');
  if (slides.length > 0) {
    let currentSlide = 0;
    const nextBtn = document.getElementById('nextSlideBtn');
    const prevBtn = document.getElementById('prevSlideBtn');

    function renderSlide(index) {
      slides.forEach((slide) => slide.classList.remove('active'));
      slides[index].classList.add('active');
    }

    if (nextBtn && prevBtn) {
      nextBtn.addEventListener('click', function () {
        currentSlide = (currentSlide + 1) % slides.length;
        renderSlide(currentSlide);
      });

      prevBtn.addEventListener('click', function () {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        renderSlide(currentSlide);
      });
    }

    setInterval(function () {
      currentSlide = (currentSlide + 1) % slides.length;
      renderSlide(currentSlide);
    }, 4500);
  }

  // 3. Dynamic Destination Filter by Region
  const regionSelector = document.getElementById('regionFilter');
  const destinationUnits = document.querySelectorAll('.destination-card-unit');

  if (regionSelector && destinationUnits.length > 0) {
    function executeFilter() {
      const activeRegion = regionSelector.value;

      destinationUnits.forEach(function (card) {
        const itemRegion = card.getAttribute('data-region');
        const matchRegion = activeRegion === 'all' || itemRegion === activeRegion;

        if (matchRegion) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    }

    regionSelector.addEventListener('change', executeFilter);
  }

  // 4. Booking Live Cost Estimator & Date Validation
  const bookingForm = document.getElementById('tourBookingForm');
  if (bookingForm) {
    const pkgSelect = document.getElementById('bookingPkg');
    const headcountInput = document.getElementById('travelerCount');
    const transportModes = document.getElementsByName('travelTransit');
    const jeepRentalCheck = document.getElementById('jeepAddon');
    const hotelCheck = document.getElementById('deluxeHotelAddon');
    const guideCheck = document.getElementById('personalGuideAddon');
    const departureDate = document.getElementById('bookingDate');
    const dateAlert = document.getElementById('dateAlertMsg');

    function updateTransportVisuals(acFare) {
      const nonAc = acFare - 1000;
      const train = nonAc - 300;
      document.getElementById('lblAc').textContent = 'AC Coach (+BDT ' + acFare + ')';
      document.getElementById('lblNonAc').textContent = 'Non-AC Coach (+BDT ' + nonAc + ')';
      document.getElementById('lblTrain').textContent = 'Intercity Train (+BDT ' + train + ')';
    }

    function calculateLiveEstimate() {
      let count = parseInt(headcountInput.value, 10);
      if (isNaN(count) || count < 1) { count = 1; }

      const selectedOption = pkgSelect.options[pkgSelect.selectedIndex];
      const basePackageRate = parseInt(selectedOption.value, 10);
      const acRate = parseInt(selectedOption.getAttribute('data-ac'), 10);
      const tripDays = parseInt(selectedOption.getAttribute('data-days'), 10);

      updateTransportVisuals(acRate);

      let transitChoice = 'ac';
      for (let i = 0; i < transportModes.length; i++) {
        if (transportModes[i].checked) {
          transitChoice = transportModes[i].value;
          break;
        }
      }

      let selectedTransitCost = acRate;
      if (transitChoice === 'nonac') {
        selectedTransitCost = acRate - 1000;
      } else if (transitChoice === 'train') {
        selectedTransitCost = acRate - 1300;
      }

      let extrasPerPerson = 0;
      if (hotelCheck.checked) extrasPerPerson += parseInt(hotelCheck.value, 10);
      if (guideCheck.checked) extrasPerPerson += parseInt(guideCheck.value, 10);

      const localJeepExpense = jeepRentalCheck.checked ? (4000 * tripDays) : 0;
      const subtotal = ((basePackageRate + selectedTransitCost + extrasPerPerson) * count) + localJeepExpense;
      const discount = count >= 5 ? subtotal * 0.10 : 0;
      const grandTotal = subtotal - discount;

      document.getElementById('calcBaseRate').textContent = 'BDT ' + basePackageRate;
      document.getElementById('calcTransitRate').textContent = 'BDT ' + selectedTransitCost;
      document.getElementById('calcJeepExpense').textContent = 'BDT ' + localJeepExpense;
      document.getElementById('calcSubtotal').textContent = 'BDT ' + subtotal;
      document.getElementById('calcDiscount').textContent = 'BDT ' + discount;
      document.getElementById('calcGrandTotal').textContent = 'BDT ' + grandTotal;
    }

    pkgSelect.addEventListener('change', calculateLiveEstimate);
    headcountInput.addEventListener('input', calculateLiveEstimate);
    jeepRentalCheck.addEventListener('change', calculateLiveEstimate);
    hotelCheck.addEventListener('change', calculateLiveEstimate);
    guideCheck.addEventListener('change', calculateLiveEstimate);

    transportModes.forEach(function (radio) {
      radio.addEventListener('change', calculateLiveEstimate);
    });

    // Form Reset Handler
    bookingForm.addEventListener('reset', function () {
      setTimeout(function () {
        calculateLiveEstimate();
        const receipt = document.getElementById('bookingReceipt');
        if (receipt) receipt.style.display = 'none';
        if (dateAlert) dateAlert.style.display = 'none';
      }, 10);
    });

    // Form Submit Handler
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const enteredDate = new Date(departureDate.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (!departureDate.value || enteredDate < today) {
        dateAlert.style.display = 'block';
        dateAlert.textContent = 'Invalid date. Travel date cannot be in the past.';
        return;
      } else {
        dateAlert.style.display = 'none';
      }

      const receipt = document.getElementById('bookingReceipt');
      if (receipt) {
        document.getElementById('rcptName').textContent = document.getElementById('custName').value;
        document.getElementById('rcptDest').textContent = pkgSelect.options[pkgSelect.selectedIndex].text;
        document.getElementById('rcptDate').textContent = departureDate.value;
        document.getElementById('rcptCost').textContent = document.getElementById('calcGrandTotal').textContent;
        receipt.style.display = 'block';
      }

      alert('Booking request registered successfully.');
    });

    calculateLiveEstimate();
  }

  // 5. FAQ Accordion Interaction
  const accordionButtons = document.querySelectorAll('.accordion-header');
  accordionButtons.forEach(function (header) {
    header.addEventListener('click', function () {
      const panel = this.nextElementSibling;
      const isOpen = panel.style.display === 'block';

      document.querySelectorAll('.accordion-body').forEach(function (b) {
        b.style.display = 'none';
      });

      if (!isOpen) {
        panel.style.display = 'block';
      }
    });
  });

  // 6. Contact Form Validation
  const messageForm = document.getElementById('agencyContactForm');
  if (messageForm) {
    messageForm.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('Thank you! Your message has been sent to our Mirpur 14 desk.');
      messageForm.reset();
    });
  }
});