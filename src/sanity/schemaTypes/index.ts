import { type SchemaTypeDefinition } from 'sanity'

import {blockContentType} from './blockContentType'
import {categoryType} from './categoryType'
import {postType} from './postType'
import {authorType} from './authorType'
import {youtubeType} from './youtubeType'
import {buttonType} from './buttonType'
import {commentType} from './commentType'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [blockContentType, categoryType, postType, authorType, youtubeType, buttonType, commentType],
}
