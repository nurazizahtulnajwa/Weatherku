// ============================================
// activities.js - CRUD with localStorage
// ============================================

// READ from localStorage when page loads
var activities = []
var deleteTargetId = null

if (localStorage.getItem('weatherku_activities')) {
  activities = JSON.parse(localStorage.getItem('weatherku_activities'))
}

// ============================================
// SAVE to localStorage
// ============================================
function saveToStorage() {
  localStorage.setItem('weatherku_activities', JSON.stringify(activities))
}

// ============================================
// CREATE / UPDATE - Save activity
// ============================================
function saveActivity() {
  var editId = document.getElementById('editId').value
  var name = document.getElementById('activityName').value.trim()
  var type = document.getElementById('activityType').value
  var weather = document.getElementById('activityWeather').value
  var minTemp = document.getElementById('minTemp').value
  var maxTemp = document.getElementById('maxTemp').value
  var notes = document.getElementById('activityNotes').value.trim()

  // validation
  if (name === '') {
    showFeedback('❌ Please enter an activity name.', 'error')
    return
  }

  if (minTemp !== '' && maxTemp !== '') {
    if (parseFloat(minTemp) > parseFloat(maxTemp)) {
      showFeedback('❌ Min temperature cannot be more than max temperature.', 'error')
      return
    }
  }

  if (editId !== '') {
    // UPDATE existing activity
    for (var i = 0; i < activities.length; i++) {
      if (activities[i].id === editId) {
        activities[i].name = name
        activities[i].type = type
        activities[i].weather = weather
        activities[i].minTemp = minTemp || '-'
        activities[i].maxTemp = maxTemp || '-'
        activities[i].notes = notes
        break
      }
    }
    saveToStorage()
    showFeedback('✅ Activity updated successfully!', 'success')
    cancelEdit()

  } else {
    // CREATE new activity
    var newActivity = {
      id: Date.now().toString(),
      name: name,
      type: type,
      weather: weather,
      minTemp: minTemp || '-',
      maxTemp: maxTemp || '-',
      notes: notes
    }
    activities.push(newActivity)
    saveToStorage()
    showFeedback('✅ Activity added successfully!', 'success')
    clearForm()
  }

  renderList(activities)
  updateStats()
}

// ============================================
// READ - Render activity list
// ============================================
function renderList(list) {
  var container = document.getElementById('activityList')
  container.innerHTML = ''

  if (list.length === 0) {
    container.innerHTML = '<div class="empty-state">📭 No activities yet. Add one above!</div>'
    return
  }

  var weatherLabels = {
    sunny: '☀️ Sunny',
    cloudy: '⛅ Cloudy',
    rainy: '🌧️ Rainy',
    windy: '💨 Windy',
    any: '🌈 Any Weather'
  }

  for (var i = 0; i < list.length; i++) {
    var a = list[i]

    var item = document.createElement('div')
    item.className = 'activity-item'

    item.innerHTML =
      '<span class="activity-badge ' + (a.type === 'outdoor' ? 'badge-outdoor' : 'badge-indoor') + '">' +
        (a.type === 'outdoor' ? '🌳 Outdoor' : '🏠 Indoor') +
      '</span>' +
      '<div class="activity-info">' +
        '<div class="activity-name">' + a.name + '</div>' +
        '<div class="activity-meta">' +
          (weatherLabels[a.weather] || a.weather) +
          ' | 🌡️ ' + a.minTemp + '°C – ' + a.maxTemp + '°C' +
          (a.notes ? ' | 📝 ' + a.notes : '') +
        '</div>' +
      '</div>' +
      '<div class="activity-actions">' +
        '<button class="btn-edit" onclick="editActivity(\'' + a.id + '\')">✏️ Edit</button>' +
        '<button class="btn-delete" onclick="openModal(\'' + a.id + '\', \'' + a.name + '\')">🗑️ Delete</button>' +
      '</div>'

    container.appendChild(item)
  }
}

// ============================================
// UPDATE - Load activity into form
// ============================================
function editActivity(id) {
  var activity = null

  for (var i = 0; i < activities.length; i++) {
    if (activities[i].id === id) {
      activity = activities[i]
      break
    }
  }

  if (!activity) return

  document.getElementById('editId').value = activity.id
  document.getElementById('activityName').value = activity.name
  document.getElementById('activityType').value = activity.type
  document.getElementById('activityWeather').value = activity.weather
  document.getElementById('minTemp').value = activity.minTemp === '-' ? '' : activity.minTemp
  document.getElementById('maxTemp').value = activity.maxTemp === '-' ? '' : activity.maxTemp
  document.getElementById('activityNotes').value = activity.notes

  document.getElementById('formTitle').textContent = '✏️ Edit Activity'
  document.getElementById('cancelBtn').classList.remove('hidden')

  // scroll to form
  document.getElementById('formTitle').scrollIntoView({ behavior: 'smooth' })
}

function cancelEdit() {
  document.getElementById('editId').value = ''
  document.getElementById('formTitle').textContent = '➕ Add New Activity'
  document.getElementById('cancelBtn').classList.add('hidden')
  clearForm()
}

// ============================================
// DELETE - Open modal
// ============================================
function openModal(id, name) {
  deleteTargetId = id
  document.getElementById('deleteActivityName').textContent = name
  document.getElementById('deleteModal').classList.remove('hidden')
}

function closeModal() {
  deleteTargetId = null
  document.getElementById('deleteModal').classList.add('hidden')
}

function confirmDelete() {
  if (!deleteTargetId) return

  var deletedName = ''

  for (var i = 0; i < activities.length; i++) {
    if (activities[i].id === deleteTargetId) {
      deletedName = activities[i].name
      activities.splice(i, 1)
      break
    }
  }

  saveToStorage()
  renderList(activities)
  updateStats()
  closeModal()
  showFeedback('✅ Activity "' + deletedName + '" deleted!', 'success')
}

// ============================================
// FILTER / SEARCH
// ============================================
function filterActivities() {
  var search = document.getElementById('searchInput').value.toLowerCase()
  var typeFilter = document.getElementById('filterType').value
  var weatherFilter = document.getElementById('filterWeather').value

  var filtered = []

  for (var i = 0; i < activities.length; i++) {
    var a = activities[i]
    var matchName = a.name.toLowerCase().includes(search)
    var matchType = typeFilter === 'all' || a.type === typeFilter
    var matchWeather = weatherFilter === 'all' || a.weather === weatherFilter

    if (matchName && matchType && matchWeather) {
      filtered.push(a)
    }
  }

  renderList(filtered)
}

// ============================================
// CLEAR ALL
// ============================================
function clearAll() {
  if (activities.length === 0) {
    showFeedback('ℹ️ No activities to clear.', 'error')
    return
  }

  if (confirm('Are you sure you want to delete ALL activities?')) {
    activities = []
    saveToStorage()
    renderList(activities)
    updateStats()
    showFeedback('✅ All activities cleared.', 'success')
  }
}

// ============================================
// STATS
// ============================================
function updateStats() {
  var total = activities.length
  var outdoor = 0
  var indoor = 0

  for (var i = 0; i < activities.length; i++) {
    if (activities[i].type === 'outdoor') {
      outdoor++
    } else {
      indoor++
    }
  }

  document.getElementById('totalCount').textContent = 'Total: ' + total
  document.getElementById('outdoorCount').textContent = '🌳 Outdoor: ' + outdoor
  document.getElementById('indoorCount').textContent = '🏠 Indoor: ' + indoor
}

// ============================================
// HELPERS
// ============================================
function clearForm() {
  document.getElementById('activityName').value = ''
  document.getElementById('activityType').value = 'outdoor'
  document.getElementById('activityWeather').value = 'sunny'
  document.getElementById('minTemp').value = ''
  document.getElementById('maxTemp').value = ''
  document.getElementById('activityNotes').value = ''
  hideFeedback()
}

function showFeedback(message, type) {
  var el = document.getElementById('formFeedback')
  el.textContent = message
  el.className = 'feedback ' + type
  el.classList.remove('hidden')
  setTimeout(function() {
    el.classList.add('hidden')
  }, 3000)
}

function hideFeedback() {
  document.getElementById('formFeedback').classList.add('hidden')
}

// ============================================
// ON PAGE LOAD
// ============================================
window.addEventListener('DOMContentLoaded', function() {
  renderList(activities)
  updateStats()
})