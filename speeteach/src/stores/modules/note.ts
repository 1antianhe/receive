import { reqAddCategory, reqAddNote, reqDeleteCategory, reqDeleteNote, reqGetCategory, reqGetNote, reqUpdateNote } from '@/api/note'
import type { Category, Note, NoteForm } from '@/api/note/type'
import { defineStore } from 'pinia'
const useNoteStore = defineStore('note', {
    state: () => {
        return {
            categoryList: [] as Category[],
            pageNote: {} as PageData<Note>,
            note: {
                noteId: '' as string,
                title: '' as string,
                content: '' as string,
                categoryId: '' as string,
                addOrUpdate: true as boolean
            }
        }
    },
    actions: {
        async updateNote() {
            let temp = this.categoryList.find(c => c.name === this.note.categoryId)?.categoryId
            if (temp === undefined || temp === null || temp === '') temp = ''
            const note: NoteForm = {
                noteId: this.note.noteId,
                content: this.note.content,
                categoryId: temp,
                title: this.note.title
            }
            console.log('更新笔记', note)
            const result = await reqUpdateNote(note)
            if (result.code === 200) {
                // await this.getNote({ pageSize: this.pageNote.size, pageNumber: this.pageNote.current })
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async deleteNote() {
            const result = await reqDeleteNote(this.note.noteId)
            if (result.code === 200) {
                // this.getNote({ pageSize: this.pageNote.size, pageNumber: this.pageNote.current })
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async getNote(page: PageInfo) {
            const result = await reqGetNote(page)
            if (result.code === 200) {
                Object.assign(this.pageNote, result.data)
                console.log('分页查询笔记', this.pageNote)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async addNote() {
            let temp = this.categoryList.find(c => c.name === this.note.categoryId)?.categoryId
            if (temp === undefined || temp === null || temp === '') temp = ''
            const note: NoteForm = {
                noteId: '',
                content: this.note.content,
                categoryId: temp,
                title: this.note.title
            }
            const result = await reqAddNote(note)
            if (result.code === 200) {
                // this.getNote({ pageSize: this.pageNote.size, pageNumber: this.pageNote.current })
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async addCategory(categoryName: string) {
            const result = await reqAddCategory(categoryName)
            if (result.code === 200) {
                console.log('添加分类', result.data)
                try {
                    await this.getCategory()
                } catch (error) { }
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async getCategory() {
            const result = await reqGetCategory()
            if (result.code === 200) {
                console.log('分类列表',result.data)
                this.categoryList.splice(0, this.categoryList.length, ...result.data)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async deleteCategory(categoryId: string) {
            const result = await reqDeleteCategory(categoryId)
            if (result.code === 200) {
                const categoryListTemp = this.categoryList.filter(c => c.categoryId != categoryId)
                this.categoryList.splice(0, this.categoryList.length, ...categoryListTemp)
                return 'ok'
            } else {
                return Promise.reject(new Error(result.message))
            }
        },
        async clearNote() {
            this.note.noteId = ''
            this.note.title = ''
            this.note.content = ''
            this.note.categoryId = ''
            this.note.addOrUpdate = true
        }
    },
    persist: {
        storage: {
            getItem(key: string) {
                return uni.getStorageSync(key)
            },
            setItem(key: string, value: any) {
                uni.setStorageSync(key, value)
            }
        }
    }
})
export default useNoteStore