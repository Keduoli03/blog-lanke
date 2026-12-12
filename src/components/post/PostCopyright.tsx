import { author, site, posts } from '@/config.json'
import { getFormattedDateTime, isSignificantDateUpdate } from '@/utils/date'
import { AnimatedSignature } from '../AnimatedSignature'
import { CopyPostLinkButton } from './CopyPostLinkButton'

function getPostUrl(slug: string) {
  return new URL(slug, site.url).href
}

export function PostCopyright({
  title,
  slug,
  date,
  lastMod,
}: {
  title: string
  slug: string
  date: Date
  lastMod?: Date
}) {
  const url = getPostUrl(slug)
  const isEdited = isSignificantDateUpdate(date, lastMod, posts.updateThresholdHours)
  const displayDate = isEdited && lastMod ? lastMod : date
  const timeLabel = isEdited ? '最后修改时间' : '发布时间'

  const displayTimeStr = getFormattedDateTime(displayDate)

  return (
    <section className="text-xs leading-loose text-secondary break-words">
      <p>文章标题：{title}</p>
      <p>文章作者：{author.name}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 wrap-anywhere">文章链接：{url}</span>
        <CopyPostLinkButton url={url} />
      </div>
      <p>
        {timeLabel}：{displayTimeStr}
      </p>
      <hr className="my-3 border-primary" />
      <div>
        <div className="float-right ml-4 my-2">
          <AnimatedSignature />
        </div>
        <p>
          商业转载请联系站长获得授权，非商业转载请注明本文出处及文章链接，您可以自由地在任何媒体以任何形式复制和分发作品，也可以修改和创作，但是分发衍生作品时必须采用相同的许可协议。
          <br />
          本文采用
          <a
            className="hover:underline hover:text-accent underline-offset-2"
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC BY-NC-SA 4.0
          </a>
          进行许可。
        </p>
      </div>
    </section>
  )
}
