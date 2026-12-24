import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import Navbar from "./Navbar";

// Mock IntersectionObserver since jsdom doesn't support it
let observerCallback;
class MockIntersectionObserver {
  constructor(callback) {
    observerCallback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  window.IntersectionObserver = MockIntersectionObserver;
  let rafId = 0;
  window.requestAnimationFrame = (cb) => { cb(); return ++rafId; };
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Navbar", () => {
  it("renders navigation links", () => {
    render(<Navbar theme="dark" switchTheme={vi.fn()} />);
    expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Honors" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Contact" })).toBeInTheDocument();
  });

  it("toggles mobile menu open/close", () => {
    render(<Navbar theme="dark" switchTheme={vi.fn()} />);
    const menu = screen.getByRole("button", { name: "Menu" });
    expect(menu).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  it("applies inert to outside elements when mobile menu is open", () => {
    // Create outside elements that the Navbar would inert
    document.body.innerHTML = `
      <div id="main">Main content</div>
      <footer>Footer</footer>
      <a class="skip-link" href="#main">Skip</a>
    `;
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    const skipLink = document.querySelector(".skip-link");

    render(<Navbar theme="dark" switchTheme={vi.fn()} />);
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);

    expect(main).toHaveAttribute("inert");
    expect(footer).toHaveAttribute("inert");
    expect(skipLink).toHaveAttribute("inert");
  });

  it("removes inert from outside elements when menu closes", () => {
    document.body.innerHTML = `
      <div id="main">Main content</div>
      <footer>Footer</footer>
      <a class="skip-link" href="#main">Skip</a>
    `;
    const main = document.getElementById("main");

    render(<Navbar theme="dark" switchTheme={vi.fn()} />);
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    fireEvent.click(menu);

    expect(main).not.toHaveAttribute("inert");
  });

  it("sets aria-current on active nav section via IntersectionObserver", () => {
    document.body.innerHTML = `
      <section id="about">About</section>
      <section id="projects">Projects</section>
    `;
    const aboutEl = document.getElementById("about");
    const projectsEl = document.getElementById("projects");

    render(<Navbar theme="dark" switchTheme={vi.fn()} />);

    // Simulate IntersectionObserver callback for "about" being visible
    act(() => {
      observerCallback([{ target: aboutEl, isIntersecting: true, intersectionRatio: 0.8 }]);
    });
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "location");

    // Simulate IntersectionObserver callback for "projects" being visible
    act(() => {
      observerCallback([{ target: projectsEl, isIntersecting: true, intersectionRatio: 0.8 }]);
    });
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "location");
  });

  it("closes menu on Escape key", () => {
    render(<Navbar theme="dark" switchTheme={vi.fn()} />);
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });
});
