import { useState } from "react";
import { ActionIcon, Anchor, Button, Group, Modal, Text, TextInput } from '@mantine/core';
import { IconExternalLink, IconPencil, IconPlus, IconTrash } from '@tabler/icons-react';
import { ActivityLink, Form, useFormStore } from "../../../../../../stores/formStore";
import { useStateStore } from "../../../../../../stores/stateStore";

const isWebUrl = (url: string) => /^https?:\/\//i.test(url)

export function Links() {
  const links = useFormStore((state) => state.links)
  const setState = useFormStore(state => state.setState)
  const viewStateProps = useStateStore((state) => (state.viewStateProps))

  const [opened, setOpened] = useState(false)
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  const updateLinks = (newLinks: ActivityLink[]) => {
    if (viewStateProps.readOnly) { return }
    setState({ links: newLinks } as Form)
  }

  const openModal = (index: number | null) => {
    setEditIndex(index)
    setUrl(index === null ? '' : links[index].url)
    setTitle(index === null ? '' : links[index].title)
    setError('')
    setOpened(true)
  }

  const saveLink = () => {
    let cleanUrl = url.trim()
    if (!cleanUrl.length) {
      setError('URL is required.')
      return
    }
    // Allow "example.com" style input, but never another scheme such as javascript:
    if (!/^[a-z][a-z0-9+.-]*:/i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl
    }
    let valid = isWebUrl(cleanUrl)
    try {
      new URL(cleanUrl)
    } catch {
      valid = false
    }
    if (!valid) {
      setError('Enter a valid web address, e.g. https://example.com')
      return
    }

    const link = { url: cleanUrl, title: title.trim() }
    if (editIndex === null) {
      updateLinks([...links, link])
    } else {
      updateLinks(links.map((existing, i) => i === editIndex ? link : existing))
    }
    setOpened(false)
  }

  const removeLink = (index: number) => {
    updateLinks(links.filter((_, i) => i !== index))
  }

  const saveOnEnter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      // Do not submit the activity form.
      e.preventDefault()
      saveLink()
    }
  }

  return (
    <div className='p-4'>
      <Text className="font-semibold">Links</Text>
      <Text className='text-xs'>Links to relevant web pages or online documents.</Text>

      { links.length > 0 &&
        <div className='mt-2 flex flex-col gap-1'>
          { links.map((link, i) => (
            <Group key={i} gap="xs" wrap="nowrap" justify="space-between">
              { isWebUrl(link.url)
                ? <Anchor href={link.url} target="_blank" rel="noopener noreferrer" className="text-sm inline-flex items-center gap-1 min-w-0">
                    <span className="truncate">{link.title || link.url}</span>
                    <IconExternalLink className='size-3 flex-none' />
                  </Anchor>
                : <Text className="text-sm truncate">{link.title || link.url}</Text>
              }
              { viewStateProps.editable &&
                <Group gap={4} wrap="nowrap">
                  <ActionIcon variant="transparent" aria-label="Edit link" onClick={() => openModal(i)}><IconPencil className="size-4" /></ActionIcon>
                  <ActionIcon variant="transparent" color="red" aria-label="Remove link" onClick={() => removeLink(i)}><IconTrash className="size-4" /></ActionIcon>
                </Group>
              }
            </Group>
          ))}
        </div>
      }

      { viewStateProps.editable &&
        <Button type="button" className="mt-3" onClick={() => openModal(null)} leftSection={<IconPlus className='size-4' />} radius='xl' variant='light' size='compact-md'>Add link</Button>
      }

      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title={editIndex === null ? 'Add link' : 'Edit link'}
        styles={{ title: { fontWeight: 600 } }}
      >
        <div className="flex flex-col gap-3">
          <TextInput
            label="URL"
            placeholder="https://"
            required
            data-autofocus
            value={url}
            error={error || null}
            onChange={(e) => { setUrl(e.currentTarget.value); setError('') }}
            onKeyDown={saveOnEnter}
          />
          <TextInput
            label="Title"
            description="Optional"
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.currentTarget.value)}
            onKeyDown={saveOnEnter}
          />
          <Group justify="flex-end" mt="xs">
            <Button type="button" variant="default" radius="xl" onClick={() => setOpened(false)}>Cancel</Button>
            <Button type="button" radius="xl" onClick={saveLink}>Save</Button>
          </Group>
        </div>
      </Modal>
    </div>
  )
}
