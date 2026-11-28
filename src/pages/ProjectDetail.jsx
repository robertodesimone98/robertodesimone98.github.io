import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getProjectBySlug, getAdjacentProjects, getProjectGroup, getOriginField, showsMeta, hasChannels } from '../data/projects'
import { formatPeriod } from '../utils/formatPeriod'
import { useInView } from '../hooks/useInView'
import { categoryLabel } from '../utils/categories'
import { projectTitle } from '../utils/projectTitle'
import ProjectHeader from '../components/ProjectHeader'
import ProjectNav from '../components/ProjectNav'
import ChannelIcons from '../components/ChannelIcons'
import VideoTile from '../components/VideoTile'
import VideoBlocks from '../components/VideoBlocks'
import Highlights from '../components/Highlights'
import '../components/ProjectDetail.css'

// Zone is already validated by ZoneLayout. Same page for both zones; the
// content comes from data/<zone>/projects.js and the texts from the locales.

// Hero images of the brand projects are not ready yet: hidden. Set to true to show them.
const SHOW_BRAND_HERO = false

function ProjectDetail() {
  const { t, i18n } = useTranslation()
  const { zone, slug } = useParams()
  const project = getProjectBySlug(zone, slug)

  const [contentRef, isContentVisible] = useInView()
  const [ctaRef, isCtaVisible] = useInView()

  if (!project) {
    return (
      <>
        <ProjectHeader zone={zone} />
        <div className="project-detail-wrap project-not-found">
          <p>{t('projectDetail.notFound')}</p>
          <Link to={`/${zone}#projects`} className="link-accent">
            {t('projectDetail.backToProjects')}
          </Link>
        </div>
      </>
    )
  }

  const { previous, next } = getAdjacentProjects(zone, slug)
  const origin = getOriginField(project)
  const showMeta = showsMeta(zone, project)
  const originValue = origin.value || t('projectDetail.labels.personalValue')
  const period = formatPeriod(project.period, i18n.language, t('projectDetail.labels.present'))
  const title = projectTitle(project, zone, t)
  const description = t(`${zone}.projects.items.${slug}.description`, { defaultValue: '' })

  // key={slug}: the page is remounted when going to the previous/next project,
  // so the tiles that were playing go back to their cover.
  return (
    <div key={slug}>
      <ProjectHeader zone={zone} />

      <div className="project-detail-wrap">
        {(zone !== 'brand' || SHOW_BRAND_HERO) && (
          <div className="project-hero">
            <VideoTile tile={project.hero} title={title} style={{ height: '100%' }} />
          </div>
        )}

        <div className="project-body">
          <div ref={contentRef} className={`fade-in-section ${isContentVisible ? 'is-visible' : ''}`}>
            <p className="project-group-label">
              {t(`projects.groups.${getProjectGroup(project)}.title`)}
              <span className="project-group-sep" aria-hidden="true">/</span>
              {title}
            </p>
            <div className="project-title-row">
              <h1>{title}</h1>
            </div>

            {description && (
              <p className="project-description">
                <Highlights text={description} />
              </p>
            )}

            <div className="metadata-row">
              {hasChannels(project) && (
                <div>
                  <div className="metadata-label">{t('projectDetail.labels.channels')}</div>
                  <ChannelIcons channels={project.channels} />
                </div>
              )}
              {showMeta && period && (
                <div>
                  <div className="metadata-label">{t('projectDetail.labels.period')}</div>
                  <div className="metadata-value">{period}</div>
                </div>
              )}
              {showMeta && (
                <div>
                  <div className="metadata-label">{t('projectDetail.labels.category')}</div>
                  <div className="metadata-value">{categoryLabel(project, t)}</div>
                </div>
              )}
              <div>
                <div className="metadata-label">{t(`projectDetail.labels.${origin.labelKey}`)}</div>
                <div className="metadata-value">
                  {origin.url ? (
                    <a href={origin.url} target="_blank" rel="noopener noreferrer" className="link-accent">
                      {originValue} ↗
                    </a>
                  ) : (
                    originValue
                  )}
                </div>
              </div>
            </div>
          </div>

          <VideoBlocks zone={zone} project={project} />

          {project.link && (
            <div ref={ctaRef} className={`fade-in-section ${isCtaVisible ? 'is-visible' : ''}`}>
              <a
                href={project.link.url}
                className="btn btn--secondary external-cta"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(`projectDetail.externalLinkLabels.${project.link.type}`)} ↗
              </a>
            </div>
          )}
        </div>
      </div>

      <ProjectNav zone={zone} current={project} previous={previous} next={next} />
    </div>
  )
}

export default ProjectDetail
