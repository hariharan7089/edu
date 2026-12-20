"use client";
import { createContext, useContext, useEffect, useState } from "react";
export const UserContext = createContext();
function ContextUserData({ children }) {
    // null = default: sidebar open on desktop, closed on phones (no flash on first load)
    const [nav, setnav] = useState(null);
    const [navmob, setnavmob] = useState(false);
    const [exporter, setExporter] = useState("false");
    const [fetchrole, setFetchrole] = useState("");
    const [navSearch, setNavSearch] = useState("");
    const [navGrade, setNavGrade] = useState("1");
    // Member list grade: null until picked, then a grade or "all"
    const [memberGrade, setMemberGrade] = useState(null);
    const [count, setCount] = useState(0);
    const [addmanually, setAddmanually] = useState(false);
    const [userDetailpopup, setUserDetailpopup] = useState(false);
    const [requestedpop, setRequestedpop] = useState(false);
    const [showAccInfo, setShowAccInfo] = useState(false);
    const [showsklinfo, setShowSklInfo] = useState(false);
    const [toggleRequest, setToggleRequest] = useState(false);
    const [schoolFilter, setSchoolFilter] = useState('');

    return (
        <UserContext.Provider value={{
            navmob,
            setnavmob,
            nav,
            setnav,
            fetchrole,
            setFetchrole,
            addmanually,
            setAddmanually,
            count,
            setCount,
            exporter,
            setExporter,
            navSearch,
            setNavSearch,
            navGrade,
            memberGrade,
            setMemberGrade,
            setNavGrade,
            userDetailpopup,
            setUserDetailpopup,
            requestedpop,
            setRequestedpop,
            showAccInfo,
            setShowAccInfo,
            showsklinfo,
            setShowSklInfo,
            toggleRequest, 
            setToggleRequest,
            schoolFilter, 
            setSchoolFilter
        }}>
            {children}
        </UserContext.Provider>
    );
}
export default ContextUserData;

/** Grade the member list shows: what was picked, else the teacher's own grade, else all grades. */
export function useMemberGrade(session) {
    const { memberGrade } = useContext(UserContext);
    if (memberGrade) return memberGrade;
    if (session?.user?.role === "teacher" && session?.user?.grade) return String(session.user.grade);
    return "all";
}
