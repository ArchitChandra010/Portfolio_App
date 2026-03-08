// src/components/InfoCards.js
import React from "react";
import "../App.css";

const LINKS = {
  getStarted: "https://capitalmind.in/getting-started/",
  community: "https://capitalmind.in/premium-slack/",
  website: "https://capitalmind.in/",
};

const LinkCard = ({ href, title, text }) => (
  <a className="info-card link-card" href={href} target="_blank" rel="noopener noreferrer">
    <strong>{title}</strong>
    <p>{text}</p>
  </a>
);

const InfoCards = () => (
  <div className="info-cards-row">
    <LinkCard
      href={LINKS.getStarted}
      title="Get started"
      text="Read our getting started guide to get the most out of your Capitalmind subscription."
    />
    <LinkCard
      href={LINKS.community}
      title="Community"
      text="Join the conversation on our exclusive community on Slack for Capitalmind Premium subscribers."
    />
    <LinkCard
      href={LINKS.website}
      title="Visit website"
      text="Keep up with our latest content on our website."
    />
  </div>
);

export default InfoCards;
