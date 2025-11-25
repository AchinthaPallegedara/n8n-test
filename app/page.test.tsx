import { render, screen } from "@testing-library/react";
import Home from "./page";
import { describe, it, expect } from "vitest";

describe("Home Page", () => {
  it("renders the Next.js logo", () => {
    render(<Home />);
    const logo = screen.getByAltText("Next.js logo");
    expect(logo).toBeInTheDocument();
  });

  it("displays the main heading", () => {
    render(<Home />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent(
      "To get started, edit the page.tsx file."
    );
  });

  it("renders templates link", () => {
    render(<Home />);
    const templatesLink = screen.getByRole("link", { name: /templates/i });
    expect(templatesLink).toBeInTheDocument();
    expect(templatesLink).toHaveAttribute(
      "href",
      expect.stringContaining("vercel.com/templates")
    );
  });

  it("renders learning center link", () => {
    render(<Home />);
    const learningLink = screen.getByRole("link", { name: /learning/i });
    expect(learningLink).toBeInTheDocument();
    expect(learningLink).toHaveAttribute(
      "href",
      expect.stringContaining("nextjs.org/learn")
    );
  });

  it("renders deploy now button", () => {
    render(<Home />);
    const deployButton = screen.getByRole("link", { name: /deploy now/i });
    expect(deployButton).toBeInTheDocument();
    expect(deployButton).toHaveAttribute(
      "href",
      expect.stringContaining("vercel.com/new")
    );
    expect(deployButton).toHaveAttribute("target", "_blank");
  });

  it("renders documentation link", () => {
    render(<Home />);
    const docsLink = screen.getByRole("link", { name: /documentation/i });
    expect(docsLink).toBeInTheDocument();
    expect(docsLink).toHaveAttribute(
      "href",
      expect.stringContaining("nextjs.org/docs")
    );
    expect(docsLink).toHaveAttribute("target", "_blank");
  });

  it("renders Vercel logomark in deploy button", () => {
    render(<Home />);
    const vercelLogo = screen.getByAltText("Vercel logomark");
    expect(vercelLogo).toBeInTheDocument();
  });

  it("displays introductory paragraph", () => {
    render(<Home />);
    const paragraph = screen.getByText(/looking for a starting point/i);
    expect(paragraph).toBeInTheDocument();
  });

  it("has correct styling classes on main container", () => {
    const { container } = render(<Home />);
    const mainElement = container.querySelector("main");
    expect(mainElement).toHaveClass("flex", "min-h-screen", "w-full");
  });

  it("renders all external links with noopener noreferrer", () => {
    render(<Home />);
    const externalLinks = screen.getAllByRole("link", {
      name: /deploy now|documentation/i,
    });
    externalLinks.forEach((link) => {
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });
  });
});
