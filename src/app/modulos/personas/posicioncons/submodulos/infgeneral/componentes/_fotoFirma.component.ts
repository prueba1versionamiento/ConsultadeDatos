import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
  selector: 'app-foto-firma',
  template: '',
  standalone: true
})
export class FotoFirmaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public archivoFirma: Archivo;

  public archivoFoto: Archivo;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperPersonaDetalle', 'PERSONADETALLE', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    //
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (this.mfiltros.pk_cpersona !== undefined) {
      let array = [];
      let dato = {
        foto: this.mfiltros.pk_cpersona,
        firma: this.mfiltros.pk_cpersona
      }
      array.push(dato);
      this.rqConsultaArchivo.cpersonas = dato;
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.pk_cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return false;
    }
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.inicializarArchivos();
    this.consultarImagenes();
  }

  postQueryImagenes(resp) {

    console.log(resp);

    if (resp.cod == 'OK') {
      if (resp.imagenes.foto !== undefined && resp.imagenes.foto != null) {
        this.marchivosngstr['carchivofoto'] = "data:image/jpg;base64," + resp.imagenes.foto;
      }
      else {
        delete this.marchivosngstr['carchivofoto'];
      }
      if (resp.imagenes.firma !== undefined && resp.imagenes.firma != null) {
        this.marchivosngstr['carchivofirma'] = "data:image/jpg;base64," + resp.imagenes.firma;
      }
      else {
        delete this.marchivosngstr['carchivofirma'];
      }

    } else {
      this.marchivosngstr = {};
    }




  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    //
  }

  public postCommit(resp: any) {
    //
  }

  inicializarArchivos() {
    this.archivoFirma = this.crearNuevoArchivo();
    this.archivoFoto = this.crearNuevoArchivo();
    this.archivoFirma.codigo = this.registro.carchivofirma;
    this.archivoFoto.codigo = this.registro.carchivofoto;
  }
  consultarImagenes() {
    this.encerarConsultaImagenes();
    this.addConsultaImagen('carchivofirma', this.archivoFirma.codigo);
    this.addConsultaImagen('carchivofoto', this.archivoFoto.codigo);
    this.ejecutarConsultaImagenes();
  }


}
