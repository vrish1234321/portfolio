---
layout: post
title: About
permalink: /about/
comments: true
gallery_images:
  - missionary.jpg
  - john_tamara.jpg
  - tamara_fam.jpg
  - surf.jpg
  - john_lora.jpg
  - lora_fam.jpg
  - lora_fam2.jpg
  - pj_party.jpg
  - trent_family.png
  - claire.jpg
  - grandkids.jpg
  - farm.jpg

---

<!-- markdownlint-disable MD033 -->

<style>
  /* Color the section headings */
  h3 {
    color: #F5F5DC;
    border-bottom: 2px solid #FFFFFF;
    padding-bottom: 6px;
  }

  /* Color list items */
  ul li {
    color: #d9e7ff;
  }

  ul li::marker {
    color: #e0dbd7;
  }

  /* Color the location cards */
  .ocs__grid-cell {
    background: #d7dadf;
    border: 2px solid #ffffff;
  }

  /* Color the greetings */
  .ocs__grid-cell p:last-child {
    color: #F5F5DC;
    font-weight: bold;
  }
</style>

## To begin with

Here are some places I have lived.

<comment>
Flags are made using Wikipedia images
</comment>

<style>
  /* Color the section headings */
  h3 {
    color: #F5F5DC;
    border-bottom: 2px solid #FFFFFF;
    padding-bottom: 6px;
  }

  /* Color list items */
  ul li {
    color: #d9e7ff;
  }

  ul li::marker {
    color: #e0dbd7;
  }

  /* Color the location cards */
  .ocs__grid-cell {
    background: #d7dadf;
    border: 2px solid #ffffff;
  }

  /* Color the greetings */
  .ocs__grid-cell p:last-child {
    color: #F5F5DC;
    font-weight: bold;
  }
</style>
<!-- The OCS grid grammar styles the container; JavaScript uses its id to add locations. -->
<div class="ocs__grid ocs__grid--card" id="grid_container">
    <!-- content will be added here by JavaScript -->
</div>

<script>
    // 1. Make a connection to the HTML container defined in the HTML div
    var container = document.getElementById("grid_container"); // This container connects to the HTML div

    // 2. Define a JavaScript object for our http source and our data rows for the Living in the World grid
    var http_source = "https://upload.wikimedia.org/wikipedia/commons/";
    var living_in_the_world = [
        {"flag": "0/01/Flag_of_California.svg", "greeting": "California", "description": "Since 4-5 months, I live here"},
        {"flag": "4/41/Flag_of_India.svg", "greeting": "India", "description": "This is where I lived for 13 years"},
         {"flag": "0/01/Flag_of_California.svg", "greeting": "hii", "description": "California -I used to live here for a year"},
         {"flag": "f/f7/Flag_of_Texas.svg", "greeting": "Texas","description": "I lived here for six-eight months"},
         {"flag": "4/41/Flag_of_India.svg", "greeting": "India", "description": "This is where I was born :)"},

        
      
    ];

    // 3a. The OCS card grid adjusts its columns to the available space.

    // 3b. Build grid items inside of our container for each row of data
    for (const location of living_in_the_world) {
        // Create a grid cell for each location
        var gridItem = document.createElement("div");
        gridItem.className = "ocs__grid-cell";
        // Add "img" HTML tag for the flag
        var img = document.createElement("img");
        img.className = "ocs__image-frame ocs__image-frame--thumbnail";
        img.src = http_source + location.flag; // concatenate the source and flag
        img.alt = location.flag + " Flag"; // add alt text for accessibility

        // Add "p" HTML tag for the description
        var description = document.createElement("p");
        description.textContent = location.description; // extract the description

        // Add "p" HTML tag for the greeting
        var greeting = document.createElement("p");
        greeting.textContent = location.greeting;  // extract the greeting

        // Append img and p HTML tags to the grid item DIV
        gridItem.appendChild(img);
        gridItem.appendChild(description);
        gridItem.appendChild(greeting);

        // Append the grid item DIV to the container DIV
        container.appendChild(gridItem);
    }
</script>

<style>
  /* Color the section headings */
  h3 {
    color: #F5F5DC;
    border-bottom: 2px solid #FFFFFF;
    padding-bottom: 6px;
  }

  /* Color list items */
  ul li {
    color: #d9e7ff;
  }

  ul li::marker {
    color: #e0dbd7;
  }

  /* Color the location cards */
  .ocs__grid-cell {
    background: #d7dadf;
    border: 2px solid #ffffff;
  }

  /* Color the greetings */
  .ocs__grid-cell p:last-child {
    color: #F5F5DC;
    font-weight: bold;
  }
</style>
### Journey through Life

Here is what I did at those places

- 🏫 For elementary school, I went to DPSM,Hyderabad, India
- 🏫 For middle school, I studied in DPSM, Hyderabad, India, until 8th grade 
- 🏫 For 8th grade, I studied in FIITJEE Madhapur, Hyderebad,India
- 🏫 I studied my first year of high school in ALLEN Madhapur, Hyderabad,India
- 🏫 Right now, I'm studying in Del Norte High School(CA)


### More about me

Student by day, and a guitarist by night. I'm always looking for some intresting hobbies 

- Both my parents are Indians.
- I have a younger brother whose currently studying in Oak Valley Middle School
- I enjoy playing basketball
- I've been learning how to play a Guitar since three years... By the way, I have two guitars- an acoustic one and an electric one.
- So far, I've been to 13 countries.
- I'm not really an animal person...
- I love watching Marvel movies.
<!-- Section 3: Image Galley is made using Style and HTML and GitHub /images -->

<style>
    .image-gallery {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        gap: 10px;
        }

    .image-gallery img {
        max-height: 150px;
        object-fit: cover;
        border-radius: 5px;
    }
</style>

<!-- This grid_container class is used by CSS styling and the id is used by JavaScript connection -->
<div class="grid-container" id="grid_container">
    <!-- content will be added here by JavaScript -->
</div> 
<img src="{{site.baseurl}}/images/about/MEEE.jpg" alt="First image">
<img src="{{site.baseurl}}/images/about/FAMILY.jpg" alt="Second image">
<img src="{{site.baseurl}}/images/about/MY BROTHER.jpg" alt="Third image">
<img src="{{site.baseurl}}/images/about/ME AND MY FRIENDS 1.jpg" alt="Fourth image">
<img src="{{site.baseurl}}/images/about/ME AND MY FRIENDS 2.jpg" alt="Fifth image">
 
 </div>