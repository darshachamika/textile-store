"use client"
import {useState,useEffect,useRef} from "react"

const paths={
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 search:"M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
 heart:"M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z",
 bag:"M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3",
 star:"M9 4Q10 12 18 13Q10 14 9 22Q8 14 1 13Q8 12 9 4ZM19 1v7m-3.5-3.5h7",
 close:"M4 4l16 16M20 4 4 20",
 filter:"M2 7h5m4 0h11M2 17h11m4 0h5M7 5h4v4H7zM13 15h4v4h-4z"
}
export function Icon({name,on=false}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]}/></svg>}
