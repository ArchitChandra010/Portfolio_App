// src/components/BlogList.js
import React from "react";
import "../App.css";

const blogs = [
  {
    date: "Apr 18, 2024",
    title: "CM Fixed Income: Exiting Banking & PSU to Add a New Gilt Fund",
    content:
      "We are increasing the duration of our Fixed Income portfolio to reflect the current macro conditions. We want to take advantage of the current higher rates to further increase the duration of the Gilt funds we hold. Read more...",
  },
  {
    date: "Apr 05, 2024",
    title: "Craftsman Automation: Poised for Growth Amid Temporary Headwinds",
    content:
      "Unlock this post by trial. Craftsman Automation excels in making precise parts for cars and machines. Amidst temporary headwinds, looks resilient with a focus on growth and innovation...",
  },
  {
    date: "Apr 03, 2024",
    title:
      "The Focused Way of Investing: Our Four-Quadrant Strategy and FY24 Review",
    content:
      "FY24 brought a 42% gain in our Capitalmind Focused portfolio, gently outperforming the Nifty's 29%. It's been a bit of a rollercoaster, especially these last few months, but that's part of equity investing...",
  },
];

const BlogList = () => (
  <div className="blog-cards">
    {blogs.map((b, i) => (
      <article className="blog-card" key={i}>
        <div className="blog-date">{b.date}</div>
        <h4 className="blog-title">{b.title}</h4>
        <p className="blog-excerpt">{b.content}</p>
        <a className="blog-link" href="#!">Read full post</a>
      </article>
    ))}
  </div>
);

export default BlogList;
