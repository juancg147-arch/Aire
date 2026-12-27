// @ts-nocheck
'use client'
import {createContext,useContext} from 'react'
import {displayExercise} from './catalogue.mjs'
const CatalogContext=createContext(null)
export const CatalogProvider=CatalogContext.Provider
export const useCatalog=()=>useContext(CatalogContext)
export function useCatalogLabel(b){
 const context=useCatalog()
 return context?displayExercise(context.d,b):b
}
