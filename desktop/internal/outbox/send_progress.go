package outbox

import (
	"io"
	"time"

	"omnimail/internal/events"
)

// 同一调度器串行投递。只有传输层提供了实际写入量，才发布可量化的进度。
type sendProgress struct {
	bus   *events.Bus
	state events.SendProgressPayload
}

func (s *Scheduler) startSending(jobID string) *sendProgress {
	p := &sendProgress{bus: s.bus, state: events.SendProgressPayload{JobID: jobID}}
	p.emit("sending")
	return p
}

func (p *sendProgress) emit(stage string) {
	p.state.Stage = stage
	p.bus.Emit(events.SendProgress, p.state)
}

func (p *sendProgress) finish() {
	if p.state.Stage != "sent" {
		p.emit("finished")
	}
}

// 计量 SMTP DATA 接受的 MIME 字节。写完后还需要 Close 发送结束符并等待服务器回复。
func (p *sendProgress) writeBody(body io.Writer, raw []byte) error {
	p.state.TotalBytes = int64(len(raw))
	p.emit("uploading")
	var last time.Time
	for len(raw) > 0 {
		chunk := raw[:min(len(raw), 32<<10)]
		n, err := body.Write(chunk)
		if err != nil {
			return err
		}
		if n != len(chunk) {
			return io.ErrShortWrite
		}
		p.state.WrittenBytes += int64(n)
		raw = raw[n:]
		if len(raw) > 0 && time.Since(last) >= 100*time.Millisecond {
			p.emit("uploading")
			last = time.Now()
		}
	}
	p.emit("confirming")
	return nil
}
