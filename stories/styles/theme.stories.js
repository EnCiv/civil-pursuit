// https://github.com/EnCiv/civil-pursuit/issues/399

import React from 'react'
import cx from 'classnames'
import { createUseStyles } from 'react-jss'
import { expect, within } from 'storybook/test'
import Theme from '../../app/components/theme'

const referenceUrl = 'https://www.figma.com/design/3s8fFwU3Eddpmwn3boWTeY/DemocracyLab-Design-System---UI-Kit?node-id=4518-7985'

const semanticGroups = [
  { title: 'Information', description: 'Notices and informational feedback.', matches: name => /Notice/.test(name) },
  { title: 'Critical', description: 'Errors, invalid input, and error feedback.', matches: name => /Error|Invalid/.test(name) },
  { title: 'Caution', description: 'In-progress states and warning feedback.', matches: name => /Progress|Warn/.test(name) },
  { title: 'Success', description: 'Successful actions and completed states.', matches: name => /success|Success|Completed|Done/.test(name) },
]
const foundationGroups = [
  { title: 'Brand', description: 'EnCiv identity and primary brand colors.', matches: name => /^enciv|^colorPrimary$/.test(name) },
  { title: 'Background', description: 'Page surfaces, containers, and selected states.', matches: name => /Background|Surface|Container|^white$|^lightModeColor$|^pointDefault$|^navHover$|^tabSelected$|^stepContainerActive$|^lightGray$|^darkModeGray$/.test(name) },
  { title: 'Border', description: 'Outlines, separators, and component boundaries.', matches: name => /Border|border|Outline|Divider|^inactiveGray$/.test(name) },
  { title: 'Text & icons', description: 'Content hierarchy, labels, and placeholder text.', matches: name => /Text|text|title|Placeholder|WordCount|wordCount|^disableGray$|^svgArrow$|^black$/.test(name) },
  { title: 'Action & other', description: 'Interactive controls, focus colors, and remaining color tokens.', matches: () => true },
]
const allGroups = [...semanticGroups, ...foundationGroups]
const entriesByGroup = Object.fromEntries(allGroups.map(group => [group.title, []]))
Object.entries(Theme.colors).forEach(([name, value]) => {
  const group = allGroups.find(group => group.matches(name))
  entriesByGroup[group.title].push([name, value])
})

const brandColors = ['encivYellowLight', 'encivYellowBright', 'encivYellow', 'encivBlue', 'encivGray']
const neutralColors = ['white', 'veryLightGrayBackground', 'lightGray', 'borderGray', 'secondaryDivider', 'hoverGray', 'disableGray', 'encivGray', 'darkModeGray', 'title', 'black']
const readableName = name => name.replace(/([a-z])([A-Z])/g, '$1 $2')
const exampleKind = name => /border|outline|divider/i.test(name) ? 'border' : /text|title|placeholder|wordcount|svgArrow/i.test(name) ? 'text' : 'background'

function ColorPreview({ name, value, classes, kind = exampleKind(name) }) {
  return (
    <span className={classes.checkerboard} aria-hidden="true">
      <span
        className={classes.swatch}
        style={kind === 'border'
          ? { background: Theme.colors.white, borderColor: value.trim() }
          : kind === 'text'
            ? { background: Theme.colors.white, color: value.trim() }
            : { background: value.trim() }}
      >
        {kind === 'text' && (
          <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
            <text x="24" y="30" textAnchor="middle" fill="currentColor" fontSize="20">Ag</text>
          </svg>
        )}
      </span>
    </span>
  )
}

function TokenGroup({ group, classes }) {
  return (
    <section className={classes.tokenGroup} aria-label={`${group.title} color tokens`}>
      <h3>{group.title}</h3>
      <p className={classes.groupDescription}>{group.description}</p>
      <table className={classes.tokenTable}>
        <thead>
          <tr><th scope="col">Token & role</th><th scope="col">Value</th><th scope="col">Example</th></tr>
        </thead>
        <tbody>
          {entriesByGroup[group.title].map(([name, value]) => (
            <tr key={name} data-theme-token={`colors.${name}`}>
              <th scope="row">
                <code>colors.{name}</code>
                <span className={classes.tokenRole}>{readableName(name)}</span>
              </th>
              <td><code data-token-value>{value}</code></td>
              <td><ColorPreview name={name} value={value} classes={classes} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Palette({ title, description, names, classes }) {
  return (
    <section className={classes.paletteGroup} aria-label={title}>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className={classes.palette}>
        {names.map(name => (
          <div key={name} className={classes.paletteColor}>
            <ColorPreview name={name} value={Theme.colors[name]} classes={classes} kind="background" />
            <code>{name}</code>
            <span>{Theme.colors[name]}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function ThemeDirectory({ className = '', ...otherProps }) {
  const classes = useStyles()
  return (
    <main className={cx(classes.directory, className)} {...otherProps}>
      <header className={classes.header}>
        <span className={classes.eyebrow}>EnCiv / Styles directory</span>
        <h1>Colors</h1>
        <p>One shared vocabulary for Civil Pursuit. Every token and value below comes directly from <code>app/components/theme.js</code>.</p>
        <a href={referenceUrl} target="_blank" rel="noreferrer">Figma layout reference</a>
        <nav className={classes.contents} aria-label="Styles directory sections">
          <a href="#foundation-heading">Foundation</a>
          <a href="#semantic-heading">Semantic</a>
          <a href="#typography-heading">Typography</a>
          <a href="#details-heading">Other styles</a>
        </nav>
      </header>

      <section className={classes.overview} aria-labelledby="guidelines-heading">
        <div>
          <h2 id="guidelines-heading">Guidelines</h2>
          <p>Use semantic tokens for their intended roles and brand colors to establish hierarchy. Check contrast for each foreground/background pairing; a color swatch alone does not establish accessibility.</p>
          <h3>Light & dark color scheme</h3>
          <p>Light surfaces keep content readable. Borders separate components, while darker text and icons establish emphasis.</p>
          <p className={classes.note}>This is a live catalog of the existing theme, not a replacement theme. Aliases with identical values are intentionally shown separately.</p>
        </div>
        <div className={classes.palettes}>
          <Palette title="Brand primary colors" description="EnCiv yellow, blue, and gray." names={brandColors} classes={classes} />
          <Palette title="Neutral colors" description="Surfaces, dividers, and the light-to-dark scale." names={neutralColors} classes={classes} />
        </div>
      </section>

      <section className={classes.section} aria-labelledby="foundation-heading">
        <div className={classes.sectionHeading}><h2 id="foundation-heading">Foundation</h2><p>Background, border, text, and interaction roles.</p></div>
        <div className={classes.foundationGrid}>
          {foundationGroups.map(group => <TokenGroup key={group.title} group={group} classes={classes} />)}
        </div>
      </section>

      <section className={classes.section} aria-labelledby="semantic-heading">
        <div className={classes.sectionHeading}><h2 id="semantic-heading">Semantic</h2><p>Feedback colors grouped by meaning.</p></div>
        <div className={classes.semanticGrid}>
          {semanticGroups.map(group => <TokenGroup key={group.title} group={group} classes={classes} />)}
        </div>
      </section>

      <section className={classes.section} aria-labelledby="typography-heading">
        <div className={classes.sectionHeading}><h2 id="typography-heading">Typography</h2><p>The same sans-serif family for titles and body copy.</p></div>
        <div className={classes.typography}>
          <div>
            <p className={classes.headingSample} style={{ fontFamily: Theme.font.headingFontFamily }}>Ideas that bring us together.</p>
            <p style={{ fontFamily: Theme.font.fontFamily, fontStyle: Theme.font.fontStyle }}>Clear, readable content makes it easier for everyone to participate.</p>
            <a href="#foundation-heading" style={Theme.enCivUnderline}>EnCiv link underline</a>
          </div>
          <dl className={classes.values}>
            {Object.entries(Theme.font).map(([name, value]) => <div key={name}><dt><code>font.{name}</code></dt><dd><code>{value}</code></dd></div>)}
            {Object.entries(Theme.enCivUnderline).map(([name, value]) => <div key={name}><dt><code>enCivUnderline.{name}</code></dt><dd><code>{value}</code></dd></div>)}
          </dl>
        </div>
      </section>

      <section className={classes.section} aria-labelledby="details-heading">
        <div className={classes.sectionHeading}><h2 id="details-heading">Other styles</h2><p>Elevation, borders, focus, layout, and motion.</p></div>
        <div className={classes.foundationGrid}>
          <section aria-label="Elevation tokens">
            <h3>Elevation</h3>
            {Object.entries(Theme).filter(([name]) => name.startsWith('boxShadow')).map(([name, value]) => (
              <div key={name} className={classes.elevationRow}>
                <span className={classes.elevationSample} style={{ boxShadow: value }} aria-hidden="true" />
                <div><code>{name}</code><p><code>{value}</code></p></div>
              </div>
            ))}
          </section>
          <section aria-label="Border and focus tokens">
            <h3>Border & focus</h3>
            {Object.entries(Theme.border.width).map(([name, value]) => (
              <div key={name} className={classes.detailRow}>
                <span className={classes.borderSample} style={{ borderWidth: value }} aria-hidden="true" />
                <code>border.width.{name}<br />{value}</code>
              </div>
            ))}
            {['focusOutline', 'focusOutlineSignUp'].map(name => (
              <div key={name} className={classes.detailRow}>
                <button type="button" className={classes.focusSample} style={{ outline: Theme[name] }}>Focus sample</button>
                <code>{name}<br />{Theme[name]}</code>
              </div>
            ))}
            <h3>Layout & stacking</h3>
            <dl className={classes.values}>
              {['condensedWidthBreakPoint', 'maxPanelWidth'].map(name => <div key={name}><dt><code>{name}</code></dt><dd><code>{Theme[name]}</code></dd></div>)}
              {Object.entries(Theme.zIndexes).map(([name, value]) => <div key={name}><dt><code>zIndexes.{name}</code></dt><dd><code>{value}</code></dd></div>)}
            </dl>
          </section>
          <section aria-label="Motion tokens">
            <h3>Motion</h3>
            <p>Durations and easing curves used throughout the interface.</p>
            <dl className={classes.values}>
              {Object.entries(Theme.motion).map(([name, value]) => <div key={name}><dt><code>motion.{name}</code></dt><dd><code>{value}</code></dd></div>)}
            </dl>
          </section>
        </div>
      </section>
    </main>
  )
}

export default {
  title: 'Styles/Theme',
  component: ThemeDirectory,
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: { description: { component: 'Civil Pursuit theme.js rendered as a styles directory. The Figma reference supplies the layout; all displayed tokens use the application theme.' } },
  },
}

export const Directory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { name: 'Colors', level: 1 })).toBeVisible()
    // Guard against accidentally omitting a token or replacing the theme with copied colors.
    const rows = canvasElement.querySelectorAll('[data-theme-token]')
    await expect(rows).toHaveLength(Object.keys(Theme.colors).length)
    for (const [name, value] of Object.entries(Theme.colors)) {
      const row = canvasElement.querySelector(`[data-theme-token="colors.${name}"]`)
      await expect(row).not.toBeNull()
      await expect(row.querySelector('[data-token-value]').textContent).toBe(value)
    }
    await expect(canvas.getByRole('heading', { name: 'Semantic', level: 2 })).toBeInTheDocument()
    await expect(canvas.getByRole('heading', { name: 'Other styles', level: 2 })).toBeInTheDocument()
  },
}

const useStyles = createUseStyles(theme => ({
  directory: {
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    padding: '3rem clamp(1rem, 4vw, 4rem) 4rem',
    borderTop: `0.375rem solid ${theme.colors.encivYellow}`,
    background: theme.colors.white,
    color: theme.colors.title,
    fontFamily: `${theme.font.fontFamily}, sans-serif`,
    fontStyle: theme.font.fontStyle,
    lineHeight: 1.6,
    '& *, & *::before, & *::after': { boxSizing: 'border-box' },
    '& h1, & h2, & h3, & p': { margin: 0 },
    '& h1': { fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.15, fontWeight: 700 },
    '& h2': { fontSize: '1.75rem', lineHeight: 1.3, fontWeight: 600 },
    '& h3': { fontSize: '1rem', fontWeight: 600 },
    '& p': { color: theme.colors.textSecondary },
    '& a': { color: theme.colors.encivBlue, ...theme.enCivUnderline },
    '& a:focus-visible, & button:focus-visible': { outline: theme.focusOutline },
    '& code': { fontSize: '0.75rem', overflowWrap: 'anywhere', whiteSpace: 'normal' },
    '& section': { minWidth: 0 },
  },
  header: {
    display: 'grid',
    justifyItems: 'start',
    gap: '1rem',
    maxWidth: theme.maxPanelWidth,
    '& p': { maxWidth: '46rem' },
  },
  eyebrow: { color: theme.colors.encivBlue, fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' },
  contents: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem', fontSize: '0.875rem', paddingTop: '0.5rem' },
  overview: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)',
    gap: '4rem',
    padding: '4rem 0',
    '& p': { marginTop: '0.75rem' },
    '& h3': { marginTop: '2rem' },
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: '2rem' },
  },
  note: { fontSize: '0.875rem', paddingTop: '1rem' },
  palettes: { display: 'grid', alignContent: 'start', gap: '2rem' },
  paletteGroup: { '& h3': { marginTop: 0 } },
  palette: { display: 'flex', flexWrap: 'wrap', gap: '1rem', paddingTop: '1rem' },
  paletteColor: { display: 'grid', alignContent: 'start', gap: '0.375rem', width: '7.5rem', '& > span:last-child': { fontSize: '0.75rem', color: theme.colors.textSecondary } },
  section: { borderTop: `${theme.border.width.thin} solid ${theme.colors.borderGray}`, padding: '3rem 0' },
  sectionHeading: { display: 'grid', gap: '0.5rem', paddingBottom: '2rem' },
  foundationGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '3rem 2rem',
    '@media (max-width: 70rem)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  semanticGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '3rem 1.5rem',
    '@media (max-width: 90rem)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  tokenGroup: { alignSelf: 'start' },
  groupDescription: { minHeight: '3.5rem', padding: '0.5rem 0 1rem', fontSize: '0.875rem' },
  tokenTable: {
    width: '100%',
    tableLayout: 'fixed',
    borderCollapse: 'collapse',
    textAlign: 'left',
    '& th, & td': { verticalAlign: 'top', textAlign: 'left', overflowWrap: 'anywhere' },
    '& thead th': { color: theme.colors.textSecondary, fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', paddingBottom: '0.75rem' },
    '& th:nth-child(1)': { width: '51%' },
    '& th:nth-child(2)': { width: '29%' },
    '& th:nth-child(3)': { width: '20%' },
    '& tbody tr': { borderTop: `${theme.border.width.thin} solid ${theme.colors.borderGray}` },
    '& tbody th, & tbody td': { padding: '1rem 0.5rem 1rem 0', fontWeight: 400 },
    '& tbody td:last-child': { paddingRight: 0 },
    '& tbody th code': { fontWeight: 600 },
  },
  tokenRole: { display: 'block', marginTop: '0.375rem', color: theme.colors.textSecondary, fontSize: '0.75rem' },
  checkerboard: {
    display: 'inline-block',
    width: '3rem',
    maxWidth: '100%',
    height: '3rem',
    borderRadius: '0.5rem',
    backgroundColor: theme.colors.white,
    backgroundImage: `conic-gradient(${theme.colors.secondaryDivider} 25%, transparent 0 50%, ${theme.colors.secondaryDivider} 0 75%, transparent 0)`,
    backgroundSize: '0.75rem 0.75rem',
    overflow: 'hidden',
  },
  swatch: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', border: `${theme.border.width.thin} solid ${theme.colors.borderGray}`, borderRadius: 'inherit', fontSize: '1.25rem', fontWeight: 600 },
  typography: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem', '& p': { marginBottom: '1rem' }, [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: { gridTemplateColumns: 'minmax(0, 1fr)' } },
  headingSample: { fontSize: '2rem', fontWeight: 600, color: `${theme.colors.title} !important`, lineHeight: 1.3 },
  values: { margin: 0, '& > div': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem', padding: '0.625rem 0', borderBottom: `${theme.border.width.thin} solid ${theme.colors.borderGray}` }, '& dt, & dd': { margin: 0, minWidth: 0 } },
  detailRow: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', padding: '1rem 0', '& code': { flex: '1 1 8rem' } },
  borderSample: { width: '3rem', height: '3rem', border: `solid ${theme.colors.encivGray}`, borderRadius: '0.5rem' },
  focusSample: { font: 'inherit', fontSize: '0.75rem', padding: '0.5rem', background: theme.colors.white, color: theme.colors.encivBlue, border: `${theme.border.width.thin} solid ${theme.colors.borderGray}`, borderRadius: '0.25rem', outlineOffset: '0.125rem' },
  elevationRow: { display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem 0', '& > div': { minWidth: 0 } },
  elevationSample: { flex: '0 0 3rem', height: '3rem', background: theme.colors.white, borderRadius: '0.5rem' },
}))
