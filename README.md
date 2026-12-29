# Tabeq: a construction company website

UX/UI design, 3D visuals and front end for a fictional design and build company. As you scroll, a building goes up floor by floor until its lights turn on.

**[Open the live site](https://inask0.github.io/tabeq/)**

![The finished building at night](docs/laptop-end.png)

## The problem

People who want to build a home have one question first: what will it cost? Most company sites answer with a contact form. Here, visitors choose the floors, size, facade and finish, and see a price range and a build time. They can then send that home to the company with one button.

![The home cost estimate](docs/laptop-cost.png)

## Laptop and phone

The phone version has its own layout: a lift panel at the bottom, one thumb away, and projects as cards to swipe.

| Start | End of the build | Services | Projects |
| --- | --- | --- | --- |
| ![](docs/phone-start.png) | ![](docs/phone-end.png) | ![](docs/phone-services.png) | ![](docs/phone-projects.png) |

## What is in it

- Ten sections: home, about, services, projects, cost estimate, teams, news, careers, questions and contact
- Navigation shaped like a lift panel, because "tabeq" means "floor" in Arabic
- Five buildings modelled and rendered in Blender, with a line to drag between day and night
- English and Arabic, with a full right to left layout
- Night mode, search with Ctrl+K, keyboard control and reduced motion

![Projects by day and by night](docs/laptop-projects.png)

![The cost estimate in Arabic, in night mode](docs/laptop-arabic.png)

## Run it

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

`npm test` checks the estimate and that both languages have the same text. To render the buildings again:

```bash
pip install bpy pillow
python art/buildings.py
python art/export.py
```

## Good to know

Tabeq is not a real company. The people, news and prices are made up, and the contact form checks the message but does not send it.

Built with React, Three.js, Vite and Blender. Developed with help from Claude (AI).
