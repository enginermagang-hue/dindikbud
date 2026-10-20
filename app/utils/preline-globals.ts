import Dropzone from 'dropzone'
import _ from 'lodash'

if (import.meta.client) {
  const w = window as any
  w.Dropzone = Dropzone
  w._ = _
}
