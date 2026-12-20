import React, { useEffect, useRef, useState } from 'react'
import { IoIosCloseCircleOutline } from 'react-icons/io'
import { motion } from 'framer-motion'
import CreatedNotice from './CreatedNotice'
const grades = [
	{
		label: 'grade 1',
		value: 1,
	},
	{
		label: 'grade 2',
		value: 2,
	},
	{
		label: 'grade 3',
		value: 3,
	},
	{
		label: 'grade 4',
		value: 4,
	},
	{
		label: 'grade 5',
		value: 5,
	},
	{
		label: 'grade 6',
		value: 6,
	},
	{
		label: 'grade 7',
		value: 7,
	},
	{
		label: 'grade 8',
		value: 8,
	},
	{
		label: 'grade 9',
		value: 9,
	},
	{
		label: 'grade 10',
		value: 10,
	},
	{
		label: 'grade 11',
		value: 11,
	},
	{
		label: 'grade 12',
		value: 12,
	},
]
function ManualAdder({ close }) {
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [school, setSchool] = useState('')
	const [about, setAbout] = useState('')
	const [error, setError] = useState('')
	const [saloader, setsaloader] = useState(false)
	const [created, setCreated] = useState(null)
	const inner = useRef()
	const SignUpHandler = async (e) => {
		e.preventDefault()
		setsaloader(true)
		try {
			const resexist = await fetch('/api/userExists', {
				method: 'POST',
				headers: {
					"Content-Type": 'application/json'
				},
				body: JSON.stringify({ email })
			})
			if (resexist.status == 200) {
				setError('Account Already exist')
				setsaloader(false)
				return
			}
		} catch (error) {
			setsaloader(false)
		}
		try {
			const resschoolexist = await fetch('/api/organiser/schollverify', {
				method: 'POST',
				headers: {
					"Content-Type": 'application/json'
				},
				body: JSON.stringify({ school })
			})
			if (resschoolexist.status == 200) {
				setError('School already Exists!')
				setsaloader(false)
				return
			}
		} catch (error) {
		}
		try {
			const res = await fetch('/api/organiser/postadmin', {
				method: 'POST',
				headers: {
					"Content-Type": 'application/json'
				},
				body: JSON.stringify({ name: name.toLowerCase(), email, school: school.toLowerCase(), about })
			})
			const data = await res.json().catch(() => ({}))
			if (res.ok) {
				setError('')
				setCreated({ name, email, tempPassword: data.tempPassword, emailed: data.emailed })
			} else {
				setError(data.message || "Couldn't add the school.")
			}
		} catch (error) {
			setError("Couldn't add the school.")
		} finally {
			setsaloader(false)
		}
	}
	useEffect(() => {
		const handler = (e) => {
			if (inner.current && !inner.current.contains(e.target)) close(false)
		}
		window.addEventListener('mousedown', handler)
		return () => window.removeEventListener('mousedown', handler)
	}, [close])
	return (
		<motion.div initial={{ opacity: .4 }} animate={{ opacity: 1 }} transition={{ type: 'spring', duration: .5 }} exit={{ opacity: 0 }} className='fixed inset-0 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm'>
			<div className="absolute top-0">
				{
					error && (
						<motion.p initial={{ opacity: .5, y: '-40px' }} animate={{ opacity: 1, y: '0px' }} transition={{ type: 'spring', duration: .5 }} className='mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600 shadow-soft'>{error}</motion.p>
					)
				}
			</div>
			<motion.div initial={{ scale: .7, opacity: .4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', duration: .5 }} exit={{ scale: .7, opacity: 0 }} ref={inner} className="relative flex h-fit max-h-[90vh] w-full max-w-lg flex-col overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
				<button type='button' aria-label='Close' onClick={() => close(false)} className='absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg text-2xl text-ink-muted hover:bg-zinc-100 hover:text-ink'><IoIosCloseCircleOutline /></button>
				<h1 className='pb-5 pr-10 text-xl font-bold tracking-tight text-ink'>Add Organizer Manually</h1>
				{created ? <CreatedNotice result={created} onDone={() => close(false)} /> :
				<form onSubmit={SignUpHandler} action="" className='flex flex-col gap-4' method="post">
					<div className="flex w-full flex-col gap-1.5">
						<label className='text-sm font-medium text-ink' htmlFor="name">Name</label>
						<input onChange={(e) => { setName(e.target.value) }} className='input' type="text" required placeholder='name' id='name' />
					</div>
					<div className="flex w-full flex-col gap-1.5">
						<label className='text-sm font-medium text-ink' htmlFor="email">Email</label>
						<input onChange={(e) => { setEmail(e.target.value) }} className='input' type="email" required placeholder='Email' id='email' />
					</div>
					<div className="flex w-full flex-col gap-1.5">
						<label className='text-sm font-medium text-ink' htmlFor="school">School</label>
						<input onChange={(e) => { setSchool(e.target.value) }} className='input' type="text" required placeholder='school name' id='school' />
					</div>
					<div className="flex w-full flex-col gap-1.5">
						<label className='text-sm font-medium text-ink' htmlFor="about">About</label>
						<input onChange={(e) => { setAbout(e.target.value) }} className='input' type="text" required placeholder='eg. principal , correspondent.....' id='school' />
					</div>
					<button type='submit' className='btn-primary mt-2 w-full py-3'>{saloader ? "processing.." : 'Add Organiser'}</button>
					<p className='rounded-xl bg-zinc-50 px-3 py-2 text-xs text-ink-muted'>We'll create a temporary password and email it to the new school admin.</p>
				</form>}
			</motion.div>
		</motion.div>
	)
}

export default ManualAdder