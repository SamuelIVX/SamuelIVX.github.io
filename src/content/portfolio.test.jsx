import { describe, expect, it } from "vitest";
import { personal, projects, honors, experiences } from "./portfolio";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../../public");

describe("portfolio content integrity", () => {
  it("personal has required contact fields", () => {
    expect(personal.name).toBeTruthy();
    expect(personal.email).toMatch(/^.+@.+\..+$/);
    expect(personal.github).toMatch(/^https:\/\/github\.com\/.+/);
    expect(personal.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/in\/.+\/?$/);
    expect(personal.resume).toMatch(/^\/resume\.pdf$/);
  });

  it("projects have unique repo keys", () => {
    const repos = projects.map(p => p.repo);
    expect(new Set(repos).size).toBe(repos.length);
  });

  it("projects have valid source URLs", () => {
    for (const project of projects) {
      expect(project.source).toMatch(/^https:\/\/github\.com\/.+/);
      if (project.demo) {
        expect(project.demo).toMatch(/^https:\/\/.+/);
      }
    }
  });

  it("project images exist in public/", () => {
    for (const project of projects) {
      if (project.image) {
        const assetPath = path.join(publicDir, project.image);
        expect(fs.existsSync(assetPath), `Missing asset: ${project.image}`).toBe(true);
      }
    }
  });

  it("experiences have unique IDs", () => {
    const ids = experiences.map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("honors have unique titles", () => {
    const titles = honors.map(h => h.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("projects have required fields", () => {
    for (const project of projects) {
      expect(project.name).toBeTruthy();
      expect(project.kind).toBeTruthy();
      expect(project.description).toBeTruthy();
      expect(Array.isArray(project.tech) && project.tech.length > 0).toBe(true);
      expect(project.repo).toBeTruthy();
    }
  });

  it("canonical resume PDF exists in public/", () => {
    expect(fs.existsSync(path.join(publicDir, "resume.pdf"))).toBe(true);
  });

  it("canonical resume is referenced in personal config", () => {
    expect(personal.resume).toBe("/resume.pdf");
  });
});
