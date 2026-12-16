import { Component, OnInit, Input, QueryList, ViewChildren, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import * as pdfjsLib from 'pdfjs-dist';
import { FileUpload } from 'primeng/fileupload';
import { DocumentoAws } from '../../../documentoAws';
import { CompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/compresionpdf.component';

@Component({
    selector: 'app-documento-cabecera',
    templateUrl: 'documentocabecera.html',
    standalone: false
})
export class DocumentoCabeceraComponent extends BaseComponent implements OnInit {

    @ViewChild('fileUploadgeneral') fileUploadsgeneral: FileUpload;

    @ViewChild(CompresionPdfComponent, { static: false }) compresionPdf: CompresionPdfComponent;

    @Output() emitirDoc = new EventEmitter<any>();

    documentoGeneralSize = 200; //10MB

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    //Metodo que valida si se ha subido un archivo
    archivoSubido: boolean = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TABSTAREAREQUISITO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.consultarCatalogos();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }


    /* PARA EXTRAER PAGINAS */
    public async listenerUploadGeneralDocument(event) {

        const file = event.files[0];

        const isValid = await this.validarNumeroDePaginasPDF(file);
        if (!isValid) {
            this.appService.dtoServicios.manejoError(this.tabid, "EL ARCHIVO DEBE TENER AL MENOS 2 PÁGINAS");
            this.reestablecerFileUpload();
            return;
        }

        let doc: DocumentoAws = new DocumentoAws(file.name);

        doc.nombre = file.name;
        this.nombreArchivoGeneral = file.name;
        doc.fileextension = file.name.substr(file.name.lastIndexOf('.') + 1);

        this.compresionPdf.subirPdfenPedazosParaComprimirWS(file, 0, this.porcentajeCompresion, { doc: doc });
    }

    // VERIFICAR EL FUNCIONAMIENTO
    private async validarNumeroDePaginasPDF(file: File): Promise<boolean> {
        const fileReader = new FileReader();
        return new Promise<boolean>((resolve, reject) => {
            fileReader.onload = async () => {
                const typedarray = new Uint8Array(fileReader.result as ArrayBuffer);
                const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
                resolve(pdf.numPages >= 2);
            };
            fileReader.readAsArrayBuffer(file);
        });
    }

    private reestablecerFileUpload() {
        if (this.fileUploadsgeneral) {
            this.fileUploadsgeneral.clear();
            this.nombreArchivoGeneral = null;
            this.archivoSubido = false;
            this.emitirDoc.emit(null);
        }
    }

    //EN LA LISTA GENERAL EL CDOCUMENTO ES LA CLAVE COMPUESTA DEL LGRUPOS
    public buscarDocumentoGenerales(keyMap: any): DocumentoAws | null {
        return null;
    }

    public verificarDocsGenerales(grupo: any): boolean {
        return true;
    }

    obtenerNombreDocumentoGeneral(grupo: any): string {
        return "Documento General"
    }

    //LIMPIA ARCHIVOS DE LOS GRUPOS PRINCIPALES
    public resetFileUploadGeneral() {
        this.reestablecerFileUpload();
    }

    /**
     * Metodo que se encarga de llenar el archivo pdf comprimido
     * @param evento informacion recibida que emite el evento de compreion de pdf
     */
    llenarArchivoPdfComprimido(evento) {
        this.archivoSubido = false;
        let doc = evento.camposExtras.doc;
        if (!evento.secomprimio) {
            //Logica para realizar la validacion del maximo tamanio del archivo
            const maxSizeFile = this.documentoGeneralSize * 1014 * 1024;
            if (evento.file.size > maxSizeFile) {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError + ', POR LO CUAL EL TAMAÑO DEL ARCHIVO NO PUEDE EXCEDER A ' + this.documentoGeneralSize + 'MB');
                } else {
                    this.mostrarMensajeError('EL TAMAÑO DEL ARCHIVO NO PUEDE EXCEDER A ' + this.documentoGeneralSize + 'MB');
                }
                this.resetFileUploadGeneral();
                return;
            } else {
                if (!this.estaVacio(evento.mensajeError)) {
                    this.mostrarMensajeError(evento.mensajeError);
                }
                if (!this.estaVacio(evento.mensajeWarm)) {
                    this.mostrarMensajeWarn(evento.mensajeWarm);
                }
                if (!this.estaVacio(evento.mensajeInfo)) {
                    this.mostrarMensajeInfo(evento.mensajeInfo);
                }
            }

        }

        doc.archivofile = evento.file;

        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (event) => {
            doc.archivobytes = (event.target.result as string).split('base64,')[1];
            this.emitirDoc.emit(doc);
            this.archivoSubido = true;
            this.mostrarMensajeSuccess('DOCUMENTO CARGADO');

        });

        fReaderBase64.readAsDataURL(evento.file);

    }
}

