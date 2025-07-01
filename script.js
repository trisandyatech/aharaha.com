// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Initialize Lucide icons
  lucide.createIcons();

  // Initialize all functionality
  initSmoothScrolling();
  initScrollAnimations();
  initContactForm();
  initMobileMenu();
  initNavbarScroll();

  console.log("Aharaha website initialized successfully");
});

// Smooth scrolling for navigation links
function initSmoothScrolling() {
  const navLinks = document.querySelectorAll('a[href^="#"]');

  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        const navHeight = document.querySelector(".nav").offsetHeight;
        const targetPosition = targetSection.offsetTop - navHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });

        // Close mobile menu if open
        const mobileMenu = document.querySelector(".nav-links");
        if (mobileMenu.classList.contains("mobile-active")) {
          mobileMenu.classList.remove("mobile-active");
        }
      }
    });
  });
}

// Function to scroll to a specific section (used by buttons)
function scrollToSection(sectionId) {
  const targetSection = document.getElementById(sectionId);
  if (targetSection) {
    const navHeight = document.querySelector(".nav").offsetHeight;
    const targetPosition = targetSection.offsetTop - navHeight - 20;

    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });
  }
}

// Scroll animations
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    ".model-card, .impact-card, .tech-feature, .point, .contact-item"
  );

  // Add scroll-animate class to elements
  animatedElements.forEach((element) => {
    element.classList.add("scroll-animate");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate");
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }
  );

  animatedElements.forEach((element) => {
    observer.observe(element);
  });
}

// Contact form handling
function initContactForm() {
  const form = document.getElementById("contactForm");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Get form data
      const formData = new FormData(form);
      const name = formData.get("name");
      const email = formData.get("email");
      const message = formData.get("message");

      // Basic validation
      if (!name || !email || !message) {
        showNotification("Please fill in all fields.", "error");
        return;
      }

      if (!isValidEmail(email)) {
        showNotification("Please enter a valid email address.", "error");
        return;
      }

      // Simulate form submission
      console.log("Contact form submission:", { name, email, message });

      // Show success message
      showNotification(
        "Thank you for your message! We'll get back to you soon.",
        "success"
      );

      // Reset form
      form.reset();
    });
  }
}

// Email validation
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Mobile menu functionality
function initMobileMenu() {
  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const navLinks = document.querySelector(".nav-links");

  if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener("click", function () {
      navLinks.classList.toggle("mobile-active");

      // Toggle icon
      const icon = this.querySelector("i");
      if (navLinks.classList.contains("mobile-active")) {
        icon.setAttribute("data-lucide", "x");
      } else {
        icon.setAttribute("data-lucide", "menu");
      }

      // Reinitialize icons
      lucide.createIcons();
    });

    // Close mobile menu when clicking outside
    document.addEventListener("click", function (e) {
      if (
        !mobileMenuToggle.contains(e.target) &&
        !navLinks.contains(e.target)
      ) {
        navLinks.classList.remove("mobile-active");
        const icon = mobileMenuToggle.querySelector("i");
        icon.setAttribute("data-lucide", "menu");
        lucide.createIcons();
      }
    });
  }
}

// Navbar scroll effect
function initNavbarScroll() {
  const nav = document.querySelector(".nav");

  window.addEventListener("scroll", function () {
    if (window.scrollY > 100) {
      nav.style.background = "rgba(255, 255, 255, 0.98)";
      nav.style.boxShadow = "0 2px 20px rgba(0,0,0,0.1)";
    } else {
      nav.style.background = "rgba(255, 255, 255, 0.95)";
      nav.style.boxShadow = "none";
    }
  });
}

// Notification system
function showNotification(message, type = "info") {
  // Remove any existing notifications
  const existingNotification = document.querySelector(".notification");
  if (existingNotification) {
    existingNotification.remove();
  }

  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;

  // Set colors based on type
  let backgroundColor, iconName;
  switch (type) {
    case "success":
      backgroundColor = "#5BA566";
      iconName = "check-circle";
      break;
    case "error":
      backgroundColor = "#ef4444";
      iconName = "alert-circle";
      break;
    default:
      backgroundColor = "#3b82f6";
      iconName = "info";
  }

  notification.innerHTML = `
        <div class="notification-content">
            <i data-lucide="${iconName}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i data-lucide="x"></i>
            </button>
        </div>
    `;

  // Add styles
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        backdrop-filter: blur(10px);
        max-width: 400px;
        font-family: 'Inter', sans-serif;
    `;

  // Style the content
  const content = notification.querySelector(".notification-content");
  content.style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
    `;

  // Style the close button
  const closeBtn = notification.querySelector(".notification-close");
  closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-left: auto;
        opacity: 0.8;
        transition: opacity 0.2s ease;
    `;

  closeBtn.addEventListener("mouseenter", () => {
    closeBtn.style.opacity = "1";
  });

  closeBtn.addEventListener("mouseleave", () => {
    closeBtn.style.opacity = "0.8";
  });

  // Add to page
  document.body.appendChild(notification);

  // Initialize icons for the notification
  lucide.createIcons();

  // Animate in
  setTimeout(() => {
    notification.style.transform = "translateX(0)";
  }, 100);

  // Close button functionality
  closeBtn.addEventListener("click", () => {
    removeNotification(notification);
  });

  // Auto remove after 5 seconds
  setTimeout(() => {
    removeNotification(notification);
  }, 5000);
}

function removeNotification(notification) {
  if (notification && notification.parentNode) {
    notification.style.transform = "translateX(100%)";
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }
}

// Add floating animation to certain elements
document.addEventListener("DOMContentLoaded", function () {
  const floatingElements = document.querySelectorAll(
    ".tech-diagram .diagram-center, .circular-icon"
  );

  floatingElements.forEach((element, index) => {
    element.style.animation = `float 3s ease-in-out infinite`;
    element.style.animationDelay = `${index * 0.5}s`;
  });
});

// Parallax effect for hero section
window.addEventListener("scroll", function () {
  const scrolled = window.pageYOffset;
  const heroImage = document.querySelector(".hero-image");

  if (heroImage) {
    const speed = scrolled * 0.1;
    heroImage.style.transform = `translateY(${speed}px)`;
  }
});

// Add hover effects to cards
document.addEventListener("DOMContentLoaded", function () {
  const cards = document.querySelectorAll(
    ".model-card, .impact-card, .tech-feature"
  );

  cards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px) scale(1.02)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)";
    });
  });
});

// CSS for mobile menu (added via JavaScript to avoid modifying CSS file)
document.addEventListener("DOMContentLoaded", function () {
  const style = document.createElement("style");
  style.textContent = `
        @media (max-width: 768px) {
            .nav-links {
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: rgba(255, 255, 255, 0.98);
                backdrop-filter: blur(10px);
                flex-direction: column;
                padding: 2rem;
                box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                transform: translateY(-100%);
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .nav-links.mobile-active {
                transform: translateY(0);
                opacity: 1;
                visibility: visible;
            }
            
            .nav-links li {
                margin-bottom: 1rem;
            }
            
            .nav-links a {
                font-size: 1.1rem;
                padding: 0.5rem 0;
                display: block;
            }
        }
    `;
  document.head.appendChild(style);
});

// Add CSS animation keyframes
document.addEventListener("DOMContentLoaded", function () {
  const style = document.createElement("style");
  style.textContent = `
        @keyframes float {
            0%, 100% {
                transform: translateY(0px);
            }
            50% {
                transform: translateY(-10px);
            }
        }
    `;
  document.head.appendChild(style);
});
