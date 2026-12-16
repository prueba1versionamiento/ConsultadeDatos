import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { BitacoraErroresComponent } from './_bitacoraErrores.component';
import { BitacoraComponent } from './_bitacora.component';
import { environment } from 'src/environments/environment';
const limiteSegmento = 8 * 1024 * 1024;

@Component({
  selector: 'app-carga-archivos',
  templateUrl: 'cargaArchivos.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, BitacoraErroresComponent, BitacoraComponent],
})
export class CargaArchivosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  public ltipoarchivo: SelectItem[] = [{ label: '...', value: null }];

  public archivoFile: File;

  public ltipoarchivototal = [];
  public ltipoarchivoCobranza = [];
  public isSelected = false;

  _filtroGestorCob: any = { pk_ctipoarchivo: "GCOBR" };
  public esfecha: boolean;
  public TIPO_ARCHIVO: String = "RTEFT";
  public TIPO_ARCHIVOB: String = "BCE02";
  public TIPO_ARCHIVOD: String = "D01";
  public TIPO_CASTIGO: String = "CSTGP";
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CARGAARCHIVOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  consultar() {
    // NO APLICA
  }

  public postQuery(resp: any) {
    // NO APLICA
  }

  grabar(): void {
    if (this.grabo) {
      this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
      return;
    }

    // if (this.estaVacio(this.rqMantenimiento.archivobytes)) {
    if (this.archivoFile == null) {
      this.mostrarMensajeError('ARCHIVO REQUERIDO');
      return;
    }
    if (this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVO || this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVOB || this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVOD) { // VISUALIZACION FECHA 
      if (this.estaVacio(this.mcampos.fprocesar)) {
        this.mostrarMensajeError("LA FECHA DE PROCESO ES REQUERIDO");
        return;
      }
      else {
        this.rqMantenimiento.fprocesar = this.fechaToInteger(this.mcampos.fprocesar);
      }
    }
    if (this.rqMantenimiento.ctipoarchivo == this.TIPO_CASTIGO) {
      if (this.mod != 7 && this.tran != 75) {
        this.mostrarMensajeError('PARA EL CASTIGO DE PRESTAMOS MASIVO, SE REQUIERE USAR LA TRANSACCIÓN 7-75 Carga masiva castigo');
        return;
      }
      if (this.rqMantenimiento.comentario === undefined || this.rqMantenimiento.comentario.trim() === '') {
        this.mostrarMensajeError('CAMPO COMENTARIO ES REQUERIDO');
        return;
      }
    }

    this.lmantenimiento = []; // Encerar Mantenimiento

    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
    // super.grabar({ multiplecommit: false });

    if (this.tran === 51 && this.mod === 0 && this.archivoFile && this.archivoFile.size > limiteSegmento) {
      this.ejecutarMantenimientoSegmento();
    } else {
      this.ejecutarMantenimiento();
    }
  }


  ejecutarMantenimiento() {
    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = this.mod
    this.rqMantenimiento.ctransaccion = this.tran;
    this.appService.dtoServicios.ejecutarRestMantenimientoFile(this.archivoFile, this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: async (resp) => {
          if (resp.cod === 'OK') {
            this.postCommit(resp);
            this.grabo = true;
          } else {
            this.appService.dtoServicios.manejoError(this.tabid, resp.msgusu);
          }
        },
        error: (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      });
  }


  ejecutarMantenimientoSegmento() {
    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 36;
    this.rqMantenimiento.ctransaccion = 84;

    const chunkSize = 5 * 1024 * 1024;
    const totalChunks = Math.ceil(this.archivoFile.size / chunkSize);
    const fileId = crypto.randomUUID();
    let currentChunk = 0;

    this.appService.dtoServicios.showSpinner();

    const enviarChunk = () => {
      const start = currentChunk * chunkSize;
      const end = Math.min(start + chunkSize, this.archivoFile.size);
      const chunk = this.archivoFile.slice(start, end);

      const rqChunk = { ...this.rqMantenimiento };
      rqChunk.chunkNumber = currentChunk;
      rqChunk.totalChunks = totalChunks;
      rqChunk.fileId = fileId;
      rqChunk.nombrearchivo = this.archivoFile.name;
      rqChunk.fileSize = this.archivoFile.size;

      this.appService.dtoServicios.ejecutarRestMantenimientoFile(chunk, rqChunk, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, mostrarSpinner: false })
        .subscribe({
          next: (resp: any) => {
            if (resp.cod === 'OK') {
              currentChunk++;
              if (currentChunk < totalChunks) {
                //ENVIAR SIGUIENTE CHUNK
                enviarChunk();
              } else {
                //SE FINALIZA
                this.appService.dtoServicios.hideSpinner();
                this.postCommit(resp);
                this.grabo = true;
              }
            } else {
              this.appService.dtoServicios.hideSpinner();
              this.appService.dtoServicios.manejoError(this.tabid, resp.msgusu);
            }
          },
          error: (err) => {
            this.appService.dtoServicios.hideSpinner();
            this.appService.dtoServicios.manejoError(this.tabid, err);
          }
        });
    };

    //INICIA ENVIO DE CHUNKS
    enviarChunk();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      super.mostrarMensajeSuccess(resp.msgusu);
    }

  }

  validaGrabar() {
    return super.validaGrabar();
  }

  seleccionTipoArchivo(event: any) {
    this.rqMantenimiento.ctipoarchivo = event.value;
    if (this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVO || this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVOB || this.rqMantenimiento.ctipoarchivo == this.TIPO_ARCHIVOD) { // VISUALIZACION FECHA 
      this.esfecha = true;
    } else {
      this.esfecha = false;
    }
  }

  onSelectArchivo(event: any) {
    const file = event.files[0];
    this.archivoFile = file;

    this.rqMantenimiento.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;
    this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

    // const fReader = new FileReader();
    // fReader.addEventListener('loadend', this.actualizaArchivo);
    // fReader.readAsDataURL(file);
  }

  // actualizaArchivo = (event) => {
  //   this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
  // }

  onCancelArchivo(event) {
    this.rqMantenimiento.nombrearchivo = null;
    this.rqMantenimiento.extension = null;
    this.rqMantenimiento.archivobytes = null;
    this.archivoFile = null;
    this.nombreArchivoGeneral = null;
  }

  cambiaModulo() {
    this.ltipoarchivo = [];

    for (const item of this.ltipoarchivototal) {
      if (item.pk.cmodulo == this.rqMantenimiento.cmoduloarchivo && item.activo) {
        this.ltipoarchivo.push({ label: item.nombre, value: item.pk.ctipoarchivo });
      }
    }

    for (const item of this.ltipoarchivoCobranza) {
      if (item.pk.cmodulo == this.rqMantenimiento.cmoduloarchivo && item.activo) {
        this.ltipoarchivo.push({ label: item.nombre, value: item.pk.ctipoarchivo });
      }
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', this.filtroModulo(), {});
    consultamod.cantidad = 200;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    const consTipoArchivo = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', this.filtroCargaArchivo(), {});
    consTipoArchivo.cantidad = 1000;
    this.addConsultaCatalogos('TIPOARCHIVO', consTipoArchivo, null, null, null);

    const consTipoArchivoCobr = super.crearConsulta('TgenCargaArchivo', 'Y', 't.nombre', this._filtroGestorCob, {});
    consTipoArchivo.cantidad = 1000;
    this.addConsultaCatalogos('TIPOARCHIVOCOBR', consTipoArchivoCobr, null, null, null);


    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.ltipoarchivototal = resp.TIPOARCHIVO;
    this.ltipoarchivoCobranza = resp.TIPOARCHIVOCOBR;
    this.rqMantenimiento.cmoduloarchivo = this.lmodulos[1].value;
    this.cambiaModulo();
  }

  private filtroCargaArchivo() {
    if (this.mod == 7 && this.tran == 170) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      return { pk_ctipoarchivo: "CONVP" };
    } else if (this.mod == 3 && this.tran == 150) {
      return { pk_ctipoarchivo: "GRCON" };
    } else if (this.mod == 15 && this.tran == 34) {
      return { pk_ctipoarchivo: "COMTC" };
    } else if (this.mod == 7 && this.tran == 75) {
      this.rqMantenimiento.ctipoarchivo = "CSTGP";
      this.isSelected = true;
      return { pk_ctipoarchivo: "CSTGP" };
    }
    return {};
  }
  private filtroModulo() {
    if (this.mod == 7 && (this.tran == 170 || this.tran == 75)) { // CARGA ARCHIVO DE CONVENIO DE PAGOS
      return { pk: 7 };
    } else if (this.mod == 3 && this.tran == 150) {
      return { pk: 3 };
    } else if (this.mod == 37 && this.tran == 3) {// CARGA ARCHIVOS MODULO 37
      return { pk: 37 };
    } else if (this.mod == 15 && this.tran == 34) {// CARGA ARCHIVOS MODULO 37
      return { pk: 15 };
    }
    return {};
  }
}
