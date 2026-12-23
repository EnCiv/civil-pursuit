// https://github.com/EnCiv/civil-pursuit/issues/399

import React from 'react'
import cx from 'classnames'
import { createUseStyles } from 'react-jss'
import { expect, userEvent, within } from 'storybook/test'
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
// Purpose, current application usage, and how the color is applied.
const colorDescriptions = {
  success: ['Reinforce a successful action or selected response.', 'Point cards, grouped points, and sign-up feedback.', 'Colors selected outlines, hover text, selection indicators, and success messages.'],
  lightSuccess: ['Give positive feedback a gentle green background.', 'Selected points, grouped points, the dual-point list, and sign-up feedback.', 'Fills selected cards and positive messages, usually paired with the darker success color.'],
  white: ['Keep surfaces clear and text readable on dark controls.', 'Buttons, cards, forms, navigation, footers, and discussion panels.', 'Used for light backgrounds and for text or icons on darker backgrounds.'],
  black: ['Provide strong text contrast on light surfaces.', 'Forms, sign-up, navigation, and the footer.', 'Applied to text in light mode; dark-mode variants switch to lighter text.'],
  borderGray: ['Separate controls and cards without a strong visual accent.', 'Buttons, forms, point cards, activity panels, and status badges.', 'Draws subtle borders; also fills some disabled buttons.'],
  title: ['Establish the main reading color and heading hierarchy.', 'Global body text, round labels, point cards, activity panels, and forms.', 'Applied to text throughout the interface; also used as the dark background of form inputs in dark mode.'],
  textPrimary: ['Make primary content easy to read.', 'Pair comparison, sign-up, terms text, and the empty round-tracker message.', 'Sets the text color for these content and message areas.'],
  textBrown: ['Keep labels legible against yellow-accented controls.', 'Yellow-accented button variants and point-lead buttons.', 'Applied to button text in default, hover, and pressed styles.'],
  encivYellow: ['Draw attention to EnCiv actions and navigation.', 'Buttons, point-lead buttons, navigation, donation content, forms, and intermission.', 'Used for accent borders, highlighted backgrounds, pressed states, and selected details.'],
  encivYellowBright: ['Distinguish the main mobile navigation surface.', 'The mobile menu, open group headers, and dropdowns in the top navigation.', 'Applied as a background fill behind navigation items.'],
  encivYellowLight: ['Visually group expanded mobile navigation items.', 'Expanded groups and nested items in the mobile navigation.', 'Fills the area behind an open group with a softer yellow than its header.'],
  encivGray: ['De-emphasize supporting information without hiding it.', 'Metadata, activity, point summaries, step instructions, status badges, and the round tracker.', 'Colors secondary labels and inactive badge text; also draws the lines between rounds.'],
  encivBlue: ['Indicate interaction with the rating response control.', 'The response control in How You Rated.', 'Changes the border color on hover and focus. Other blue controls often use primaryButtonBlue instead.'],
  lightModeColor: ['Provide the white color used by light navigation modes.', 'The top navigation bar.', 'Used for the light-mode background and in the navigation mode-dependent text styles.'],
  disableGray: ['Show that an action is temporarily unavailable.', 'Secondary buttons, feeling choices, and navigation controls in Compare, Why, and Review.', 'Changes the label color when the control is disabled.'],
  textSecondary: ['Give supporting text a quieter visual weight.', 'How You Rated and the point matrix.', 'Applied to explanatory and empty-state text beneath the main content.'],
  colorPrimary: ['Emphasize sign-up navigation and actions.', 'The sign-up form.', 'Colors tab controls and text-only actions; this aliases the EnCiv blue value.'],
  navText: ['Keep mobile navigation labels and selection marks consistent.', 'The mobile menu in the top navigation bar.', 'Colors menu labels, active underlines, and navigation details against yellow menu surfaces.'],
  navSurface: ['Define a translucent neutral surface for navigation.', 'No current application references.', 'Defined in the theme, but not currently applied to a navigation background.'],
  navHover: ['Define a subtle hover fill for navigation.', 'No current application references.', 'Defined in the theme, but current navigation hover styles use other tokens.'],
  inputBorder: ['Define the normal boundary of a text input.', 'Point inputs, sign-up fields, terms controls, and the top navigation.', 'Applied to field borders and a navigation panel background; used as a fallback border in the terms control.'],
  inputErrorBorder: ['Draw attention to an invalid field or form error.', 'Point inputs, generated forms, and sign-up.', 'Colors invalid input borders and error outlines; generated forms also reuse it for error text.'],
  inputErrorContainer: ['Group validation feedback with a pale red background.', 'Point inputs, generated forms, sign-up, and the Rank step.', 'Fills invalid fields, error messages, and the invalid ranking area.'],
  inputWordCount: ['Define a muted color for an input word counter.', 'No current application references.', 'The token is available in the theme, but no current word counter applies it.'],
  inputErrorWordCount: ['Make word-limit and form errors noticeable.', 'Point-input word counters and generated form error messages.', 'Applied to the counter or message text when validation fails.'],
  cardOutline: ['Provide a very light neutral for subtle surfaces and light text.', 'Pair comparison and generated forms.', 'Fills comparison controls and hover surfaces; used for input text in dark-mode forms despite the token name.'],
  disableSecBorderGray: ['Keep disabled secondary controls recognizable.', 'Secondary buttons, feeling choices, and controls in Compare, Why, and Review.', 'Draws a muted border around the control when it is disabled.'],
  disableTextBlack: ['Provide a softer dark color for labels and supporting copy.', 'Disabled buttons, How You Rated, sign-up, and intermission.', 'Colors disabled button labels as well as explanatory text; it is not limited to disabled states.'],
  primaryButtonBlue: ['Establish the main blue for actions and visual hierarchy.', 'Shared buttons, headings, links, forms, navigation, step controls, and the round tracker.', 'Used for button fills and borders, prominent text, focus details, and the current round label.'],
  inputFieldPlaceholder: ['Distinguish a hint from a value the user has entered.', 'Text inputs in the sign-up form.', 'Applied to the input placeholder text with partial opacity.'],
  passwordInputPlaceholder: ['Keep password hints distinct and readable.', 'Password inputs in the sign-up form.', 'Overrides the normal placeholder color for password fields.'],
  mouseDownPrimeBlue: ['Provide a darker blue for an active or emphasized action.', 'Primary buttons, sign-up links, and terms links.', 'Fills a primary button while pressed and darkens link text on hover.'],
  hoverGray: ['Indicate that a point input can be edited.', 'Point-input fields.', 'Changes the input border color on hover.'],
  darkModeGray: ['Create a dark surface for light text.', 'Dark-mode footers, generated forms, and top navigation.', 'Applied to dark backgrounds and some mode-dependent navigation text.'],
  lightGray: ['Differentiate a quiet surface or secondary interaction.', 'Pending status badges, step containers, and grouping controls.', 'Fills pending badges, active step surfaces, hover states, and grouping count labels.'],
  secondaryDivider: ['Separate sections and outline low-emphasis containers.', 'Question boxes, metadata, rankings, step navigation, grouping, and pending badges.', 'Draws subtle borders and separators, including the outline of a pending status badge.'],
  statusBadgeProgressBorder: ['Outline work that is still in progress.', 'In-progress status badges, comparison and review indicators, and shared status messages.', 'Applied as the border color for the progress palette and its compact indicators.'],
  statusBadgeProgressBackground: ['Give unfinished work a pale yellow surface.', 'In-progress badges, comparison and review indicators, the dual-point list, and shared status messages.', 'Fills progress indicators and the dual-point list container.'],
  statusBadgeProgressTextColor: ['Keep in-progress status text readable on its yellow surface.', 'The shared progress palette used by status badges and status messages.', 'Applied as the text color when the status is progress or in progress.'],
  statusBadgeCompletedBorder: ['Outline work that has been completed.', 'Completed badges, comparison and review indicators, and shared status messages.', 'Applied as the border color for the complete or done palette.'],
  statusBadgeCompletedBackground: ['Give completed work a pale green surface.', 'Completed badges, comparison and review indicators, and shared status messages.', 'Fills the indicator or message when its status is complete or done.'],
  statusBadgeCompletedTextColor: ['Make completion labels readable and recognizable.', 'The shared completion palette used by status badges and status messages.', 'Colors the text when the status is complete or done.'],
  statusBadgeInactiveBorder: ['Outline a status that is not active.', 'Inactive status badges and the shared inactive status palette.', 'Applied to the badge border when its status is inactive.'],
  statusBadgeInactiveBackground: ['Keep an inactive status visually neutral.', 'Inactive status badges and the shared inactive status palette.', 'Fills inactive badges with white rather than a progress or completion tint.'],
  statusBadgeResponseColor: ['Present a response count without a colored badge surface.', 'Response-style status badges.', 'Colors the label and number; this badge variant has no visible border.'],
  statusBadgeErrorBorder: ['Draw attention to a status that needs correction.', 'Error status badges and error messages in StatusBox.', 'Colors the border red when the shared status palette receives an error state.'],
  statusBadgeErrorBackground: ['Give an error message a gentle red surface.', 'Error status badges and error messages in StatusBox.', 'Fills the badge or message container when its status is error.'],
  statusBadgeErrorTextColor: ['Make error labels readable and clearly distinguishable.', 'Error status badges and error messages in StatusBox.', 'Applied to the message and label text in the shared error palette.'],
  rankInvalidBorder: ['Mark a ranking area that needs a valid choice.', 'The Rank step.', 'Draws the border around the invalid ranking area, paired with the error-container background.'],
  rankInvalidText: ['Draw attention to an invalid point selection.', 'The Point component.', 'Applied to the point text through its invalid-text style.'],
  statusBoxErrorBackground: ['Define a pale red surface for error feedback.', 'No current application references.', 'StatusBox currently uses statusBadgeErrorBackground through the shared status palette instead.'],
  statusBoxErrorBorder: ['Define a red outline for error feedback.', 'No current application references.', 'StatusBox currently uses statusBadgeErrorBorder through the shared status palette instead.'],
  statusBoxDoneBackground: ['Define a pale green surface for completion feedback.', 'No current application references.', 'StatusBox currently uses statusBadgeCompletedBackground through the shared status palette instead.'],
  statusBoxDoneBorder: ['Define a green outline for completion feedback.', 'No current application references.', 'StatusBox currently uses statusBadgeCompletedBorder through the shared status palette instead.'],
  statusBoxWarnBackground: ['Separate a warning from normal content without treating it as an error.', 'Warning messages in StatusBox through the shared status palette.', 'Fills the message container with pale yellow when the status is warn.'],
  statusBoxWarnBorder: ['Outline a warning message.', 'Warning messages in StatusBox through the shared status palette.', 'Colors the border when the status is warn, paired with the warning background.'],
  statusBoxNoticeBackground: ['Give informational messages a distinct, calm surface.', 'Notices in StatusBox through the shared status palette.', 'Fills the message container with pale blue when the status is notice.'],
  statusBoxNoticeBorder: ['Outline an informational message.', 'Notices in StatusBox through the shared status palette.', 'Colors the border when the status is notice, paired with the notice background.'],
  roundTrackerBackground: ['Define a near-white surface for round progress.', 'Not currently referenced by the round tracker.', 'The current round-tracker wrapper uses a transparent background instead.'],
  inactiveGray: ['Reduce the emphasis of unavailable actions and step separators.', 'Disabled actions in grouped points and separators in the step bar.', 'Fills disabled controls and their borders, and draws the step-bar separator background.'],
  stepContainerActive: ['Define a translucent blue surface for an active step.', 'No current application references.', 'Defined in the theme but not currently applied by step components.'],
  svgArrow: ['Keep step-navigation arrows visually subdued.', 'Arrow graphics in the step bar.', 'Applied to the SVG path stroke rather than its background or text.'],
  transparent: ['Allow the underlying surface to remain visible.', 'No current references to this theme token.', 'Components currently use the CSS transparent keyword directly instead.'],
  tabSelected: ['Make the selected tab or matrix heading distinct.', 'Sign-up tabs and the point matrix.', 'Fills the selected sign-up tab and the matrix heading surface with pale blue.'],
  pointDefault: ['Define a white default surface for a point.', 'No current application references.', 'Defined in the theme, but current point backgrounds use other tokens such as white.'],
  focusRing: ['Add a translucent blue highlight without hiding the surface below.', 'Grouped-point selection indicators and top-navigation items.', 'Fills the selection halo and navigation selection or hover backgrounds; it is not only a keyboard-focus color.'],
  radioButtonSelected: ['Make a selected radio choice clear.', 'Radio-style selection controls in grouped points.', 'Colors the inner selection dot and the checked indicator border.'],
  radioButtonUnselected: ['Keep an unselected choice visible without suggesting selection.', 'Radio-style controls in grouped points and rankings.', 'Draws the outer border or SVG stroke of an unselected option.'],
  wordCount: ['Define a muted text color for word counts.', 'No current application references.', 'Defined in the theme, but no current word counter applies this token.'],
  lightBlueBackground: ['Differentiate matrix headings and a selected neutral rating.', 'The point matrix and ranking controls.', 'Fills matrix header cells and the selected neutral option.'],
  lightGrayBackground: ['Make matrix rows easier to follow across columns.', 'Even-numbered rows in the point matrix.', 'Fills the first and rating cells to create alternating row shading.'],
  veryLightGrayBackground: ['Give empty states a quiet surface.', 'Empty-state panels in How You Rated and the point matrix.', 'Fills the panel behind the explanatory empty-state message.'],
}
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
          {entriesByGroup[group.title].map(([name, value]) => {
            const [purpose, where, how] = colorDescriptions[name]
            return (
              <tr key={name} data-theme-token={`colors.${name}`}>
                <th scope="row">
                  <code>colors.{name}</code>
                  <span className={classes.tokenRole} data-token-description>{purpose}</span>
                  <details className={classes.usage}>
                    <summary>Where & how</summary>
                    <dl>
                      <dt>Where</dt><dd>{where}</dd>
                      <dt>How</dt><dd>{how}</dd>
                    </dl>
                  </details>
                </th>
                <td><code data-token-value>{value}</code></td>
                <td><ColorPreview name={name} value={value} classes={classes} /></td>
              </tr>
            )
          })}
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
        <p>Each color includes its purpose. Expand <strong>Where & how</strong> for current application usage; tokens without application references are marked explicitly.</p>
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
      await expect(row.querySelector('[data-token-description]')).not.toBeEmptyDOMElement()
      const usage = within(row)
      await expect(usage.getByText('Where', { exact: true }).nextElementSibling).not.toBeEmptyDOMElement()
      await expect(usage.getByText('How', { exact: true }).nextElementSibling).not.toBeEmptyDOMElement()
    }
    const errorBorder = within(canvasElement.querySelector('[data-theme-token="colors.statusBadgeErrorBorder"]'))
    await userEvent.click(errorBorder.getByText('Where & how', { exact: true }))
    await expect(errorBorder.getByText('Error status badges and error messages in StatusBox.')).toBeVisible()
    await expect(errorBorder.getByText('Colors the border red when the shared status palette receives an error state.')).toBeVisible()
    await userEvent.click(errorBorder.getByText('Where & how', { exact: true }))
    canvas.getByRole('heading', { name: 'Colors', level: 1 }).scrollIntoView()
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
  tokenRole: { display: 'block', marginTop: '0.375rem', color: theme.colors.textSecondary, fontSize: '0.8125rem' },
  usage: {
    marginTop: '0.5rem',
    fontSize: '0.8125rem',
    color: theme.colors.textSecondary,
    '& summary': { cursor: 'pointer', color: theme.colors.encivBlue },
    '& summary:focus-visible': { outline: theme.focusOutline },
    '& dl': { margin: '0.5rem 0 0' },
    '& dt': { fontWeight: 600, marginTop: '0.5rem' },
    '& dd': { margin: 0 },
  },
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
