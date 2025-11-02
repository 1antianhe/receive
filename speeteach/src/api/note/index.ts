import { http } from "@/utils/http"
import type { Category, Note, NoteForm } from "./type"

enum API {
    AddNote_URL = '/api/note',
    DeleteNote_URL = '/api/note/delete',
    UpdateNote_URL = '/api/note',
    GetNote_URL = '/api/note/get',
    AddCategory_URL = '/api/category',
    DeleteCategory_URL = '/api/category',
    GetCategory_URL = '/api/category',
    GetReview_URL = '/api/note/get/review',
    Review_URL = "/api/reviews"
}

export const reqAddNote = async (note: NoteForm) => {
    return await http<Note>({
        url: API.AddNote_URL,
        method: 'POST',
        data: note,
    })
}

export const reqDeleteNote = async (noteId: string) => {
    return await http<null>({
        url: API.DeleteNote_URL,
        data: { noteId }
    })
}

export const reqUpdateNote = async (note: NoteForm) => {
    return await http<Note>({
        url: API.UpdateNote_URL,
        method: 'PUT',
        data: note
    })
}

export const reqGetNote = async (page: PageInfo) => {
    return await http<PageData<Note>>({
        url: API.GetNote_URL,
        method: 'POST',
        data: page
    })
}

export const reqAddCategory = async (categoryName: string) => {
    return await http<Category>({
        url: API.AddCategory_URL,
        method: 'POST',
        data: { categoryName }
    })
}

export const reqDeleteCategory = async (categoryId: string) => {
    return await http<null>({
        url: API.DeleteCategory_URL,
        method: 'DELETE',
        data: { categoryId }
    })
}

export const reqGetCategory = async () => {
    return await http<Category[]>({ url: API.GetCategory_URL })
}

export const reqGetReview = async()=>{
    return await http<Note[]>({ url: API.GetReview_URL ,method:'GET'})
}
export const reqReview = async(noteId : string)=>{
    return await http<null>({ url: API.Review_URL,method:'GET',data:{noteId} })
}
