import fs from 'fs'
import path from 'path'
import axios from 'axios'
import FormData from 'form-data'
import 'dotenv/config'


const removeBackground = async (filePath, outputPath) => {
  const image = fs.readFileSync(filePath)
  const response = await axios({
    method: 'post',
    url: 'https://api.remove.bg/v1.0/removebg',
    data: image,
    headers: {
      'X-Api-Key': process.env.REMOVE_BG_API_KEY,
      'Content-Type': 'application/octet-stream',
    },
    responseType: 'arraybuffer',
  })
  fs.writeFileSync(outputPath, response.data)
}


const cartoonify = async (filePath) => {
  const formData = new FormData()
  formData.append('image', fs.createReadStream(filePath))

  const response = await axios.post('https://api.deepai.org/api/toonify', formData, {
    headers: {
      'Api-Key': process.env.DEEPAI_API_KEY,
      ...formData.getHeaders(),
    },
  })

  return response.data.output_url
}


export const transformImage = async (req, res) => {
  try {
    const file = req.file
    const option = req.body.option 

    if (!file) return res.status(400).json({ message: 'No file uploaded' })

    if (option === 'remove-bg') {
      const uploadDir = path.join(process.cwd(), 'uploads')
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir)

      const outputPath = path.join(uploadDir, `removed-${Date.now()}.png`)
      await removeBackground(file.path, outputPath)
      return res.json({ url: `/uploads/${path.basename(outputPath)}` })
    } else if (option === 'cartoon') {
      const cartoonUrl = await cartoonify(file.path)
      return res.json({ url: cartoonUrl })
    } else {
      return res.status(400).json({ message: 'Invalid option' })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Transformation failed', error: err.message })
  }
}
