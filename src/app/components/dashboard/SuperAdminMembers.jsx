'use client'
import { TableSkeleton } from '../Skeletons'
import React, { useContext, useEffect, useMemo, useState, useRef } from 'react'
import { UserContext } from '@/ContextUser'
import DataTable, { createTheme } from 'react-data-table-component';
import { json2csv } from 'json-2-csv';
import { AnimatePresence, motion } from 'framer-motion';
import { FaRegEdit } from 'react-icons/fa';
import { webName } from '../globalDetails';
import { AiOutlineClose, AiOutlineCloseCircle, AiOutlineDown, AiOutlineDownload, AiOutlineReload, AiOutlineUp } from 'react-icons/ai';
function SuperAdminMember() {
  const {
    navSearch,
    count,
    setCount,
    setExporter,
    exporter,
    userDetailpopup,
    setUserDetailpopup,
  } = useContext(UserContext)
  const [pulse, setPulse] = useState(false)
  const fetcher = async () => {
    const userdata = await fetch('/api/memberlistsuperadmin', {
      method: "PUT",
      headers: {
        "Content-Type": 'application/json'
      },
      body: JSON.stringify({ reqfrom: "superadmin" }),
      cache: 'no-store', next: { revalidate: 0 }
    })
    const responce = await userdata.json()
    return responce
  }
  createTheme('edulearntable', {
    text: {
      primary: '#18181b',
      secondary: '#71717a',
    },
    background: {
      default: '#ffffff',
      hover: '#f7f3fb'
    },
    context: {
      background: 'red',
      text: '#FFFFFF',
    },
    divider: {
      default: '#f4f4f5',
    },
    action: {
      button: 'red',
      hover: 'red',
      disabled: 'rgba(0,0,0,.12)',
    },
  }, 'light');
  const customStyles = {
    rows: {
      style: {
        border: 'none',
        shadow: 'none',
        background: '#ffffff',
        minHeight: '56px',
        cursor: 'pointer',
        width: '100%'
      },
    },
    headRow: {
      style: {
        background: '#fafafa',
        borderBottom: '1px solid #f4f4f5',
        minHeight: '44px',
      },
    },
    headCells: {
      style: {
        paddingLeft: '16px', // override the cell padding for head cells
        paddingRight: '16px',
        background: '#fafafa',
        fontWeight: 600,
        color: "#71717a",
        fontSize: ".75rem",
        textTransform: 'uppercase',
        letterSpacing: '.05em',
        width: '100%'
      },
    },
    pagination: {
      style: {
        borderTop: '1px solid #f4f4f5',
        color: '#71717a',
      },
    },
    noData: {
      style: {
        padding: '48px 16px',
        color: '#71717a',
      },
    },
    cells: {
      style: {
        padding: '8px',
      },
    },
  };
  const columns = [
    {
      name: 'name',
      selector: row => row.name,
      sortable: true,
      cell: row => (
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold uppercase text-brand-700">{(row.name || '?').charAt(0)}</span>
          <span className="font-medium text-ink">{row.name}</span>
        </div>
      ),
    },
    {
      name: 'email',
      selector: row => row.email,
    },
    {
      name: 'school',
      selector: row => row.school,
    },
    {
      name: 'role',
      selector: row => row.role,
      sortable: true,
      cell: row => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${row.role === 'admin' ? 'bg-brand-50 text-brand-700 ring-brand-100' : row.role === 'teacher' ? 'bg-amber-50 text-amber-700 ring-amber-100' : row.role === 'student' ? 'bg-sky-50 text-sky-700 ring-sky-100' : 'bg-zinc-50 text-zinc-700 ring-zinc-200'}`}>{row.role}</span>
      ),
    },
  ];
  const [filterText, setFilterText] = React.useState('');
  useEffect(() => {
    if (exporter == "export") {
      const exported = json2csv(filterText ? filterText : memberdata)
      let csvContent = "data:text/csv;charset=utf-8," + exported
      var encodedUri = encodeURI(csvContent);
      const handleDownload = () => {
        const link = document.createElement('a');
        link.download = 'member-list-export';
        link.href = encodedUri;
        link.click();
      };
      handleDownload()
      setExporter("false")
    }
  }, [exporter])
  const hoverstyle = {
    rows: {
      style: {
        background: 'red'
      }
    },
  }
  const [selectedrecord, setSelectedRecord] = useState({})
  const [usereditable, setUsereditable] = useState(false)
  const RowMenu = async (e) => {
    try {
      await setUserDetailpopup(true)
      setSelectedRecord({ id: e._id, name: e.name, email: e.email, school: e.school, role: e.role, standard: e?.standard });
    } catch (error) {

    }
  }
  const [updatinguser, setupdatinguser] = useState(false)
  const [deleteuser, setdeleteuser] = useState(false)
  const [status, setStatus] = useState(false)
  const UpdateUserEvent = async (e) => {
    setupdatinguser(true);
    e.preventDefault();
    const formdata = new FormData(e.target)
    formdata.append('id', selectedrecord.id)
    formdata.append('oldschool', selectedrecord.school)
    formdata.append('role', selectedrecord.role)
    setStatus(true)
    const res = await fetch('/api/register', {
      method: 'PUT',
      body: formdata
    })
    if (res.ok) {
      setUsereditable(false)
      setUserDetailpopup(false)
      setupdatinguser(false)
      setStatus(false)
      setCount(count + 1)
    }

  }
  const RemoveUserEvent = async (e) => {
    e.preventDefault();
    setUserDetailpopup(false)
    setdeleteuser(true)
  }
  const RemoveUserconformed = async () => {
    setStatus(true)
    const remover = await fetch('/api/superadmin/remover', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ role: selectedrecord.role, school: selectedrecord.school, id: selectedrecord.id })
    }).then((data) => {
      if (data.ok) {
        setdeleteuser(false)
        setStatus(false)
        setCount(count + 1)

      }
    })
  }

  const [schoolfilterdata, setSchoolFilterData] = useState([])
  const [memberdata, setMemberdata] = useState();
  useEffect(() => {
    setMemberdata(undefined)
    setPulse(true)
    fetcher().then((data) => {
      setMemberdata(data)
      setPulse(false)
    })
  }, [count])

  const [schoolfilter, setSchoolFilter] = useState('')
  const [schoolfiltertoggle, setSchoolFilterToggle] = useState(false)
  const [roleFilter, setroleFilter] = useState('')
  const [roleFilterToggle, setRoleFilterToggle] = useState(false)
  const roleFilterRef = useRef(null);
  const schoolFilterRef = useRef(null);

  useEffect(() => {
    const handleClose = (e) => {
      if (!schoolFilterRef.current?.contains(e.target)) {
        setSchoolFilterToggle(false);
      }
      if (!roleFilterRef.current?.contains(e.target)) {
        setRoleFilterToggle(false);
      }
    }
    window.addEventListener('click', handleClose)
    return () => window.removeEventListener('click', handleClose)
  }, [])

  const rolejson = ['admin', 'teacher', 'student']
  useEffect(() => {
    fetch('/api/schoolList', {
      method: "PUT",
      headers: {
        "Content-Type": 'application/json'
      },
      cache: 'no-store', next: { revalidate: 0 }
    }).then((data) => data.json()).then((values) => setSchoolFilterData(Array.isArray(values) ? values : [])).catch((err) => { })
  }, [schoolfilter, schoolfiltertoggle])
  // Rows shown: recomputed whenever the data or any filter changes (filters combine)
  const filterdata = useMemo(() => {
    if (!Array.isArray(memberdata)) return memberdata
    const has = (v, q) => String(v || '').toLowerCase().includes(q.toLowerCase())
    return memberdata.filter((item) =>
      (!schoolfilter || has(item.school, schoolfilter)) &&
      (!roleFilter || has(item.role, roleFilter)) &&
      (!navSearch || has(item.name, navSearch) || has(item.email, navSearch)))
  }, [memberdata, navSearch, roleFilter, schoolfilter])

  const [inSchoolName, setInSchoolName] = useState([]);



  useEffect(() => {
    fetch("/api/schoolList", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => response.json())
      .then((data) => setInSchoolName(data));
  }, []);

  const [outSchoolName, setOutSchoolName] = useState('')
  const [isSchoolOpen, setIsSchoolOpen] = useState(false);
  const [isNotValid, setIsNotValid] = useState(false);
  const [check, setCheck] = useState('')


  useEffect(() => {
    const validate = () => {
      const optionExist = inSchoolName.find(
        (item) => (
          item.schoolname?.toLowerCase() == outSchoolName.toLowerCase().trim()
        ));
      optionExist || outSchoolName == ""
        ? setIsNotValid(false)
        : setIsNotValid(true);
    };
    validate();


  }, [check]);



  const toggleSchool = () => {
    setIsSchoolOpen(true);

  };

  const handleChangeSchool = (e) => {
    const value = e.target.value;
    setIsSchoolOpen(true)
    setOutSchoolName(value)
  };

  const handleBlurSchool = (e) => {
    const value = e.target.value;
    setIsSchoolOpen(false)
    setOutSchoolName(value);
    (selectedrecord.role !== "admin") ? setCheck(value) : null
  };

  const handleClickSchool = (value) => {
    setOutSchoolName(value)

    setIsNotValid(false);
    setIsSchoolOpen(false);
  };

  const handleFocusSchool = () => {
    setIsSchoolOpen(true);
  }
  const handleEdit = () => {
    setUsereditable(!usereditable)
    setOutSchoolName(selectedrecord.school)
  }
  return (
    <div className='w-full'>
      <AnimatePresence mode='wait'>
        {
          userDetailpopup && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: 'tween', duration: .5 }} className="fixed inset-0 z-[60] grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm">
              <motion.div initial={{ y: 20 }} animate={{ y: 0 }} exit={{ opacity: 20 }} transition={{ type: 'tween', duration: .3, delay: .2 }} className="flex w-full max-w-md flex-col rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 text-lg text-ink-muted">
                  <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-zinc-100 hover:text-ink" onClick={() => { setUserDetailpopup(false); setUsereditable(false) }}><AiOutlineClose /></button>
                  <h1 className='text-center text-base font-bold capitalize text-ink'>Account detail ({selectedrecord.role})</h1>
                  <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-zinc-100 hover:text-ink" onClick={handleEdit}><FaRegEdit /></button>
                </div>
                <form onSubmit={usereditable ? UpdateUserEvent : RemoveUserEvent} className='flex w-full flex-col gap-4 pt-5' action="" method="post">
                  <div className="flex w-full flex-col gap-1.5">
                    <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Name</label>
                    {
                      usereditable ?
                        <input type="text" placeholder='name' id='name' defaultValue={selectedrecord.name} name='name' className='input' /> :
                        <p className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' > {selectedrecord.name} </p>
                    }
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Email</label>
                    {
                      usereditable ?
                        <input type="email" placeholder='email' id='email' defaultValue={selectedrecord.email} name="email" className='input' /> :
                        <p className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' >{selectedrecord.email}</p>
                    }
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    <label htmlFor="school" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">school</label>
                    {
                      usereditable ? (
                        <div className='relative w-full'>
                          <input type="text" value={outSchoolName} placeholder='school' id='school' name='school' onClick={toggleSchool} onBlur={handleBlurSchool} onFocus={handleFocusSchool} onChange={handleChangeSchool} className='input capitalize' />
                          {(selectedrecord.role !== "admin" && inSchoolName.filter((data) => {
                            return outSchoolName === "" ? true : data.schoolname.toLowerCase().trim().includes(outSchoolName.toLowerCase().trim());
                          }).length > 0) &&


                            <AnimatePresence mode="wait">
                              {isSchoolOpen && (
                                <motion.div
                                  initial={{ y: 10, opacity: 0.6 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  exit={{ y: 10, opacity: 0 }}
                                  transition={{ duration: 0.5, type: "spring" }}
                                  className="absolute shadow max-h-64 overflow-auto w-full mt-2 z-40 pl-2 py-2 px-2 rounded-lg grid gap-2 bg-white round"
                                >
                                  {" "}
                                  {inSchoolName
                                    // filter the data according to input
                                    .filter((data) => {
                                      return outSchoolName === ""
                                        ? true
                                        : data.schoolname.toLowerCase().trim().includes(outSchoolName?.toLowerCase().trim());
                                    })
                                    .map((option, index) => {
                                      return (
                                        <p
                                          className="capitalize cursor-pointer p-1 w-full rounded-lg hover:bg-gray-100"


                                          onClick={() => {
                                            handleClickSchool(option.schoolname);
                                          }}
                                          key={option.schoolname}
                                        >
                                          {" "}
                                          {option.schoolname}
                                        </p>
                                      );
                                    })}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          }
                          {
                            isNotValid && (
                              <p className="text-red-500 text-xs">
                                Invalid School Name
                              </p>
                            )
                          }

                        </div>
                      ) :
                        <p className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' > {selectedrecord.school} </p>
                    }
                  </div>
                  {
                    usereditable && (
                         <button type='submit' disabled={isNotValid} className='btn-primary mt-1 w-full py-3'>Update Account</button>
                    )
                  }
                  {
                    !usereditable && (
                      <button type='submit' className='mt-1 w-full rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 ring-1 ring-inset ring-red-100 transition hover:bg-red-100'>Remove Account</button>
                    )
                  }
                </form>
              </motion.div>
            </motion.div>
          )
        }
      </AnimatePresence>
      <AnimatePresence mode='wait'>
        {
          deleteuser && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: 'tween', duration: .5 }} className="fixed inset-0 z-[60] grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm">
              <motion.div initial={{ y: 20 }} animate={{ y: 0 }} exit={{ opacity: 20 }} transition={{ type: 'tween', duration: .3, delay: .2 }} className="flex w-full max-w-md flex-col rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 text-lg text-ink-muted">
                  <h1 className='text-center text-base font-bold capitalize text-ink'>Confirm removal ({selectedrecord.role})</h1>
                  <button className='btn-ghost' onClick={() => { setdeleteuser(false); setUserDetailpopup(true) }}>Cancel</button>
                </div>
                {
                  (selectedrecord.role == "admin") && (
                    <p className='my-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-100'>Warning removing account {selectedrecord.email} will terminate <strong>all users</strong>  belong to {selectedrecord.school} school. click conform to remove</p>
                  )
                }
                {
                  (selectedrecord.role == "teacher") && (
                    <p className='my-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-100'>Warning removing account {selectedrecord.email} will terminate <strong>user</strong> belong to {selectedrecord.school} school. click conform to remove</p>
                  )
                }
                {
                  (selectedrecord.role == "student") && (
                    <p className='my-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-100'>Warning removing account {selectedrecord.email} will terminate <strong>user</strong> belong to {selectedrecord.school} school. click conform to remove</p>
                  )
                }
                <button onClick={RemoveUserconformed} className='w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition hover:bg-red-700'>{status ? "Removing…" : "Confirm removal"}</button>
              </motion.div>
            </motion.div>
          )
        }
      </AnimatePresence>
      <div className="flex flex-col">
        <div className="mb-5 flex w-full flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className='text-2xl font-bold tracking-tight text-ink'>Accounts</h1>
            <p className='mt-1 text-sm text-ink-muted'>Everyone with access to {webName}, across all schools.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center justify-center">
              <div ref={schoolFilterRef} className="relative flex flex-col">
                {
                  !schoolfilter && (
                    <button
                      onClick={() => setSchoolFilterToggle(!schoolfiltertoggle)}
                      className='toolbar-btn'
                    >All schools {schoolfiltertoggle ? <AiOutlineUp /> : <AiOutlineDown />}
                    </button>
                  )
                }
                {
                  schoolfilter && (
                    <button
                      className='toolbar-btn max-w-[180px] border-brand-200 bg-brand-50 text-brand-700'
                      onClick={() => { setSchoolFilterToggle(false); setSchoolFilter('') }}
                    >
                      <p className='truncate'>{schoolfilter}</p><AiOutlineCloseCircle className='shrink-0' />
                    </button>
                  )
                }
                {
                  schoolfiltertoggle && (
                    <div className="card absolute left-0 top-full z-20 mt-2 flex max-h-72 min-w-[200px] flex-col overflow-y-auto p-1.5">
                      {schoolfilterdata.length === 0 && (
                        <p className='px-3 py-3 text-sm text-ink-muted'>No schools yet. Add an organizer to create one.</p>
                      )}
                      {
                        schoolfilterdata.map((item) => {
                          return <button key={item._id} onClick={() => { setSchoolFilter(item.schoolname); setSchoolFilterToggle(false); }} className='rounded-lg px-3 py-2 text-left text-sm capitalize text-ink-soft hover:bg-zinc-100 hover:text-ink'>{item.schoolname}</button>
                        })
                      }
                    </div>
                  )
                }
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div ref={roleFilterRef} className="relative flex flex-col">
                {
                  !roleFilter && (
                    <button
                      onClick={() => setRoleFilterToggle(!roleFilterToggle)}
                      className='toolbar-btn'
                    >All roles {roleFilterToggle ? <AiOutlineUp /> : <AiOutlineDown />}
                    </button>
                  )
                }
                {
                  roleFilter && (
                    <button
                      className='toolbar-btn'
                      onClick={() => { setRoleFilterToggle(false); setroleFilter('') }}
                    >
                      {roleFilter}<AiOutlineCloseCircle />
                    </button>
                  )
                }
                {
                  roleFilterToggle && (
                    <div className="card absolute left-0 top-full z-20 mt-2 flex max-h-72 min-w-[200px] flex-col overflow-y-auto p-1.5">
                      {
                        rolejson.map((item, i) => {
                          return <button key={i} onClick={() => { setroleFilter(item); setRoleFilterToggle(false) }} className='rounded-lg px-3 py-2 text-left text-sm capitalize text-ink-soft hover:bg-zinc-100 hover:text-ink'>{item}</button>
                        })
                      }
                    </div>
                  )
                }
              </div>
            </div>
            <button aria-label="Refresh" title="Refresh" onClick={() => setCount(count + 1)} className="toolbar-btn px-2.5"><AiOutlineReload className='text-lg' /></button>
          </div>
        </div>
      </div>
      {
        (pulse) ? <Pulsecomponent /> :
          <div className="card overflow-hidden">
          <DataTable columns={columns} data={filterdata ? filterdata : memberdata} direction="auto"
            fixedHeaderScrollHeight="100%"
            pagination
            responsive
            subHeaderAlign="right"
            subHeaderWrap
            customStyles={customStyles}
            theme='edulearntable'
            paginationResetDefaultPage={true}
            highlightOnHover={hoverstyle}
            onRowClicked={RowMenu}
          />
          </div>
      }
    </div>
  )
}

export default SuperAdminMember


const Pulsecomponent = () => <TableSkeleton />
