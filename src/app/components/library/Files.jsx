'use client'
import { AiOutlineCloseCircle } from "react-icons/ai";
import { BiCheckCircle } from "react-icons/bi";
// pending :hadle file size, file not send eroor handle
import { AiOutlineClose } from "react-icons/ai";
import { BiInfoCircle } from "react-icons/bi";
import { MdPictureAsPdf } from "react-icons/md";
import { BiCloudUpload } from 'react-icons/bi'
import useSWR from 'swr'
import React, { useEffect, useState, useContext } from 'react'
import { BsThreeDotsVertical } from 'react-icons/bs'
import SkeletonAnimation from '../SkeletonAnimation'
import fetchFiles from '@/utils/FetchFiles'
import axios from 'axios'
import Rename from "./Rename";
import ProgressComp from './ProgressComponent'
import Popper from './DeleteRename_Poppper'
import { db } from '@/firebase/firebase'
import { v4 as uuid } from 'uuid'
import { useRouter } from "next/navigation";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage"
import { useSession } from "next-auth/react";
import { UserContext } from "@/ContextUser";
import Alert from "./Alert";
import { AnimatePresence, motion } from "framer-motion";
let filesShow = []
function Files() {
  const router = useRouter()

  const [isRenameOpen, setIsRenameOpen] = useState(false)
  const [renameId, setRenameId] = useState(null)

  const { data: session, loading } = useSession()
  let { school: SCHOOL, role: ROLE } = session.user
  const [isSuperadmin, setSuperAdmin] = useState(session.user.role === "superadmin")
  const { navGrade: GRADE, schoolFilter, setnav } = useContext(UserContext)
  const [data, setData] = useState([])
  const [isAnimate, setIsAnimate] = useState(true)
  const [newFile, setNewFile] = useState(0)
  const [progress, setProgress] = useState({
    state: 0,
    title: "",
    icon: ""

  })
  const [progVisible, setProgVisible] = useState(false)
  const [pop_DEl_Rename, setPop_Del_Rename] = useState(null)
  const [delete_id, setDelete_id] = useState(null)
  const [file_Name, setName] = useState(null)
  const [alert, setAlert] = useState({ alert: false, message: "" })
  const [fileStatus, setFileStatus] = useState("")
  const [statusPopup, setStatusPopup] = useState(false)
  const [fileUploadStatus, setFileUploadStatus] = useState([])


  useEffect(() => {
    if (progVisible) {
      setnav(false)
    }
  }, [progVisible])

  useEffect(() => {
    const fetchData = () => {


      try {
        fetchFiles(session, GRADE, schoolFilter).then(res => {
          if (res) {
            setIsAnimate(false)

            setData(res)
          }
        })
      } catch (error) {
      }
    }

    fetchData()

  }, [newFile, GRADE, loading, schoolFilter])




  useEffect(() => {
    // Define the event listener function
    function clickEvent(e) {
      const tag = e.target.tagName
      switch (tag) {
        case "DIV":
          if (!(e.target.classList.contains("delete_rename"))) {

            setPop_Del_Rename(null)
          }
          break;
        case "SECTION":
          setPop_Del_Rename(null)
          break;
        case "P":
          setPop_Del_Rename(null)
          break;
        case "DIV":
          setPop_Del_Rename(null)
          break;
        case "UL":
          setPop_Del_Rename(null)
          break;
        case "SVG":
          setPop_Del_Rename(null)
          break;
        case "PATH":
          setPop_Del_Rename(null)
          break;

        case "LABEL":
          setPop_Del_Rename(null)
          break;
        default:
          null

      }

    }

    // Add event listener when component mounts
    window.addEventListener("click", clickEvent);

    // Remove event listener when component unmounts
    return () => {
      window.removeEventListener("click", clickEvent);
    };
  })

  function handlePopClick(index, id, name) {


    if (index === pop_DEl_Rename) {

      setPop_Del_Rename(null)
    }
    else {
      if (!isRenameOpen) {

        setPop_Del_Rename(index)
        setDelete_id(id)
        setName(name)
      }
    }
    if (!isRenameOpen) {
      setRenameId(index)
    }
  }
  const pdfClick = (e, URL, fileName) => {
    const threeDotParent = e.target.classList.contains("three_dot")
    const threeDotSvg = e.target.parentElement.classList.contains("three_dot")
    if ((!threeDotParent && !threeDotSvg) && pop_DEl_Rename === null) {
      if (!isRenameOpen) {
        router.push("/reader/" + URL + (fileName ? "?name=" + encodeURIComponent(fileName) : ""))
      }
    }

  }


  const statusIndicator = (e, id) => {
    setStatusPopup(true)

    axios.get("/api/status", { params: { id: id } }).then((res) => {
      setFileUploadStatus(res.data)
      console.log(res.data);
    })
  }

  const status = fileUploadStatus.map((item) => {
    const audio = item.audio
    const transcript = item.transcript
    const status = []
    for (let index = 0; index < 4; index++) {
      if (audio[index] == index + 1) {
        if (transcript[index] == index + 1) {
          status.push(
            <div className="col-span-7 flex justify-around">
              <section className="flex justify-evenly gap-x-4 font-semibold"  > voice {index + 1} <span className="text-green-400"><BiCheckCircle /></span></section>
              <section className="flex justify-evenly gap-x-4 font-semibold"> Transcript {index + 1} <span className="text-green-400"><BiCheckCircle /></span></section>
            </div>
          )
        }
        else {
          status.push(
            <div className="col-span-7 flex justify-around">
              <section className="flex justify-evenly gap-x-4 font-semibold"  > voice {index + 1} <span className="text-green-400"><BiCheckCircle /></span></section>
              <section className="flex justify-evenly gap-x-4 font-semibold"> Transcript {index + 1} <span className="text-red-400"><AiOutlineCloseCircle /></span></section>
            </div>
          )
        }
      }
      else {

        status.push(
          <div className="col-span-7 flex justify-around">
            <section className="flex justify-evenly gap-x-4 font-semibold"  > voice {index + 1} <span className="text-red-400"><AiOutlineCloseCircle /></span></section>
            <section className="flex justify-evenly gap-x-4 font-semibold"> Transcript {index + 1} <span className="text-red-400"><AiOutlineCloseCircle /></span></section>
          </div>
        )
      }

    }

    return status
  })

  if (!data.message && data) {
    filesShow = data.map((item, index) => {
      let name = item.fname
      let size = item.fsize
      let id = item.fid
      let status = item.fstatus
      const URLID = id
      //work done on items
      //for file name
      let trimName = item.fname
      trimName = trimName.split(".pdf")
      trimName = trimName[0]
      name = name.split(/\.(pdf|docx|doc)$/)[0];
      name = name.length > 30 ? name.slice(0, 30) + '...' : name
      // for file size
      size = size / 1000
      size = size > 1000
        ? (size / 1000).toFixed(2) + 'MB/s'
        : Math.floor(size) + ' KB/s'
      if (isSuperadmin) {


        return (
          <div
            key={'file' + index}
            className='group relative grid grid-cols-8 items-center w-full cursor-pointer rounded-xl border border-transparent px-2 text-sm text-ink-soft transition hover:border-zinc-200 hover:bg-white hover:shadow-soft'
          >
            <span className='col-span-1 grid place-items-center py-3' onClick={(e) => pdfClick(e, URLID, trimName)}>
              <span className='grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-xl text-red-500'><MdPictureAsPdf /></span>
            </span>
            <p
              className='col-span-5 sm:col-span-6 flex items-center truncate font-medium text-ink' onClick={(e) =>{
                status==="completed" ?pdfClick(e, URLID, trimName):null}}
              key={'filename' + index}
            >
              {name}
            </p>
            {
              isSuperadmin &&
              (status !== 'pending' ? (

                <span className='three_dot col-span-2 sm:col-span-1 ml-auto grid h-9 w-9 place-items-center rounded-lg text-lg text-ink-muted hover:bg-zinc-100 hover:text-ink' key={index} onClick={() => { handlePopClick(index, id, trimName) }} >
                  <BsThreeDotsVertical />
                </span>
              ) : (
                <div title="Processing ..." className='three_dot col-span-2 sm:col-span-1 ml-auto grid h-9 w-9 place-items-center rounded-lg cursor-default'>
                  <div className="cursor-pointer text-2xl text-amber-500 animate-pulse" onClick={(e) => statusIndicator(e, URLID)}>
                    <BiInfoCircle />
                  </div>

                </div>
              )


              )
            }
            <AnimatePresence mode="wait">

              {(renameId == index) && isRenameOpen && (

                <div className="h-screen w-screen fixed backdrop-blur-sm z-[3] top-0 ">

                  <div className="fixed z-[3]  w-full flex justify-center top-48 left-1">
                    <Rename name={file_Name} id={delete_id} update={setNewFile} closePop={setPop_Del_Rename} animate={setIsAnimate} rename={setIsRenameOpen} />
                  </div>
                </div>
              )


              }
            </AnimatePresence>
            <AnimatePresence mode="wait">

              {pop_DEl_Rename === index &&



                <Popper name={file_Name} id={delete_id} rename={setIsRenameOpen} update={setNewFile} closePop={setPop_Del_Rename} animate={setIsAnimate} progressVisible={setProgVisible} progressSet={setProgress} />

              }
            </AnimatePresence>
          </div>
        )
      }
      else {
        return (

  status !== 'pending' ? (
<div
            key={'file' + index}
            className='group relative grid grid-cols-8 items-center w-full cursor-pointer rounded-xl border border-transparent px-2 text-sm text-ink-soft transition hover:border-zinc-200 hover:bg-white hover:shadow-soft'
          >
            <span className='col-span-1 grid place-items-center py-3' onClick={(e) => pdfClick(e, URLID, trimName)}>
              <span className='grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-xl text-red-500'><MdPictureAsPdf /></span>
            </span>
            <p
              className='col-span-5 sm:col-span-6 flex items-center truncate font-medium text-ink' onClick={(e) => pdfClick(e, URLID, trimName)}
              key={'filename' + index}
            >
              {name}
            </p>
            
          
          </div>

  ):null


          
        )

      }

    })
  }
  const renderData = (
    data.message ? (
      !isAnimate ? (
        <div className='flex min-h-[320px] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-zinc-200 bg-white px-6 py-16 text-center'><span className='grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-3xl text-brand-600'><BiCloudUpload /></span><p className='text-base font-semibold text-ink'>Nothing here yet</p><p className='text-sm text-ink-muted'>Oops, {data.message}.</p></div>
      ) : null
    ) : !isAnimate && (
      filesShow
    )
  );




  async function handleChange(e) {
    let file = e.target.files[0]
    const _uuid = uuid()
    const NAME = file.name

    //TODO:firebase operation
    if (file) {
      if (NAME.includes(".pdf")) {
        //   if ((file.size / 1024) / 1024 <= 5) {

        /*  const fileData = new FormData
         fileData.append("pdf", file) */
        setProgVisible(true)
        /*       setProgress({
                title: "extracting Text",
                icon: "extract"
              }) */
        /*         const audioURl = await getText(fileData, _uuid)
         */
        /*    setProgress({
             title: "Creating Transcript...",
             icon: "transcript"
           }) */
        /*           await getTranscript(audioURl, _uuid)
         */        /*   await getTranscript(audioURl, _uuid) */
        if (ROLE === "superadmin") {
          SCHOOL = "default"
        }
        const reference = ref(db, `files/${_uuid}`)
        const uploadTask = uploadBytesResumable(reference, file);

        uploadTask.on("state_changed", (snapshot) => {
          let progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          progress = Math.round(progress)

          setProgress({ state: progress, title: "uploading : ", icon: "upload" });
          switch (snapshot.state) {
            case 'paused':
              break;
            case 'running':
              break;
          }

        }, (err) => {
          // e.g. storage bucket missing, or storage rules refuse the upload
          console.error('upload failed:', err?.code || err)
          setProgVisible(false)
          setProgress(0)
          e.target.value = ""
          setAlert({ state: true, title: "Upload failed", message: "File storage isn't reachable right now; check the Firebase settings and try again." })
        }, () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            const fileData = {
              fname: file.name,
              fsize: file.size,
              _fid: _uuid,
              furl: downloadURL,

              fgrade: GRADE,
              fschool: SCHOOL

            }


            sendData(fileData)
            setProgVisible(false)
            setProgress(0)
            e.target.value = ""
            axios.post('/api/uploaddata', { data: _uuid }).then(({ data }) => {
              if (data.message == 'success') setFileStatus('pending')
            })

          })

        })
        //  }
        /* else {
          setAlert({ state: true, title: "File too large", message: "Only PDFs up to 5 MB are accepted. Please split your file." })

          e.target.value = ""

        } */



      }
      else {
        setAlert({ state: true, title: "PDFs only", message: "Only PDF files can be uploaded right now. Please save your file as a PDF and try again." })
        e.target.value = ""
      }
    }

  }

  async function sendData(data) {
    setProgVisible(true)
    const sendFile = await axios.post(
      `/api/files`,
      data)
    if (sendFile.status !== 200) {
      // need to handle jk
    } else {
      setProgVisible(false)

      setIsAnimate(true)
      setNewFile(newFile + 1)
    }

  }
  return (
    <div>
      <div className='mb-5 flex w-full flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight text-ink'>Shared Library <span className='ml-1 rounded-full bg-brand-50 px-2.5 py-0.5 align-middle text-sm font-semibold text-brand-700'>{data.length || 0}</span></h1>
          <p className='mt-1 text-sm text-ink-muted'>PDFs and documents shared with your school, sorted by grade.</p>
        </div>
        {isSuperadmin && <div>
          <input
            type='file'
            accept='.pdf,.doc,.docx'
            onChange={e => handleChange(e)}
            name='file'
            id='fileUpload'
            hidden
          />
          <label htmlFor='fileUpload' className='btn-primary cursor-pointer'>
            <BiCloudUpload className='text-lg' /> Upload file
          </label>
        </div>}
      </div>
      <section className='relative z-[1] flex w-full flex-col items-stretch gap-1'>
        <AnimatePresence mode="wait">
          {progVisible && (
            <div className="h-screen w-screen fixed backdrop-blur-sm z-[9] left-0 top-0 ">
              <ProgressComp progressChange={progress} />
            </div>
          )}


        </AnimatePresence>
        {renderData}
        {isAnimate && (
          <div role="status" aria-label="Loading files" className="flex w-full flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonAnimation key={i} />)}
          </div>
        )}
        {alert.state && <Alert msg={alert.message} title={alert.title} click={setAlert} />}


        <AnimatePresence>
          {
            statusPopup && (
              <div className="h-screen w-screen fixed backdrop-blur-sm z-[9] left-0 top-0 flex justify-center items-center">



                <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={
                  {
                    duration: .5,

                    type: "tween",

                  }
                } exit={{ x: 1000 }} className=" grid  top-10 grid-rows-8 border backdrop-blur-md min-h-80 w-96 rounded-lg grid-flow-col grid-cols-6">

                  <span className="text-xl col-start-7 p-3 text-gray-400 cursor-pointer row-span-1" onClick={() => setStatusPopup(false)}>
                    <AiOutlineClose />
                  </span>
                  {status}

                </motion.div>
              </div>
            )

          }
        </AnimatePresence>
      </section>

    </div>
  )
}

export default Files
