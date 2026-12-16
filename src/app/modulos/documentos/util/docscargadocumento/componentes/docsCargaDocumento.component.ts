import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-docs-carga',
    templateUrl: 'docsCargaDocumento.html',
    standalone: false
})
export class DocsCargaDocumentoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input()
    public tituloDialog = 'Documento';

    @Input()
    public tituloEjecutar = 'Aceptar';

    @Input()
    public mostrarEjecutar = true;

    @Input()
    public nombreDescarga = 'documento';

    public mostrarDescargar = false;

    @Output()
    aceptaDoc = new EventEmitter();

    public pdfSrc: any;

    public pdfBase64: any;

    public page = 1;

    public rotacion = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CARGADOC', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    cancelar() {
        this.mostrarDialogoGenerico = false;
    }

    aceptar() {
        this.mostrarDialogoGenerico = false;
        this.aceptaDoc.emit({});
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public listenerUpload(event) {
        const file = event.files[0];
        this.nombreArchivoGeneral = file.name;
        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (eventend) => {
            this.pdfBase64 = eventend.srcElement['result'].split('base64,')[1];
            this.pdfSrc = this.base64ToArrayBuffer(this.pdfBase64);
        });
        fReaderBase64.readAsDataURL(file);

        this.mostrarMensajeSuccess('DOCUMENTO PRE-CARGADO');
    }

    public inicio() {
        this.rotacion = 0;
    }

    public next() {
        this.rotacion = this.rotacion + 90;
        if (this.rotacion === 360) {
            this.rotacion = 0;
        }
    }

    public previous() {
        if (this.rotacion === -360) {
            this.rotacion = 0;
        }
        this.rotacion = this.rotacion - 90;
    }

    public actualizaArchivo(strbase64) {
        this.pdfBase64 = strbase64;
        this.pdfSrc = this.base64ToArrayBuffer(this.pdfBase64);
    }

    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    public descargarDocumento() {
        this.descargarBytes(this.pdfBase64, 'pdf', this.nombreDescarga);
    }
}
