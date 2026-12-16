import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { LovComponentesNegocioComponent } from '../../../lov/componentesnegocio/componentes/lov.componentesNegocio.component';
import { LovServiciosComponent } from '../../lov/servicios/componentes/lov.servicios.component';
import { MetodosComponent } from './metodos.component';
import { ParametrosComponent } from './parametros.component';
import { EncabezadosComponent } from './encabezados.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MantServiciosComponent } from '.././componentes/mantServicios.component';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-servicio',
  templateUrl: 'servicio.html',
  standalone: true,
  imports: [SharedModule, LovServiciosComponent, FileUploadModule, LovComponentesNegocioComponent, EncabezadosComponent, MantServiciosComponent, ParametrosComponent, MetodosComponent],
})
export class ServicioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovServiciosComponent, { static: false })
  private lovServicio: LovServiciosComponent;

  @ViewChild(LovComponentesNegocioComponent, { static: false })
  private lovCompNegocio: LovComponentesNegocioComponent;

  @ViewChild(MetodosComponent, { static: true })
  public metodos: MetodosComponent;

  @ViewChild(ParametrosComponent, { static: true })
  public parametros: ParametrosComponent;

  @ViewChild(EncabezadosComponent, { static: true })
  public encabezados: EncabezadosComponent;

  public archivoCert: Archivo;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenServicio', 'SERVICIO', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenComponente', 'nombre', 'ncomponente', 'i.pk=t.ccomponente');
    this.addConsultaPorAlias(this.alias, consulta);

    const conMetodos = this.metodos.crearDtoConsulta();
    this.addConsultaPorAlias(this.metodos.alias, conMetodos);

    const conParams = this.parametros.crearDtoConsulta();
    this.addConsultaPorAlias(this.parametros.alias, conParams);

    const conEncabezados = this.encabezados.crearDtoConsulta();
    this.addConsultaPorAlias(this.encabezados.alias, conEncabezados);

    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.metodos.fijarFiltrosConsulta();
    this.parametros.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos() && this.metodos.validaFiltrosRequeridos() &&
      this.parametros.validaFiltrosRequeridos() && this.encabezados.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.metodos.postQueryEntityBean(resp);
    this.parametros.postQueryEntityBean(resp);
    this.encabezados.postQueryEntityBean(resp);

    this.inicializarArchivos();
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.marchivosng['carchivocert'] = this.archivoCert;

    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.metodos.alias, this.metodos.getMantenimiento(2, false, 'TgenServicio', 'pk', 'pk.cservicio'));
    super.addMantenimientoPorAlias(this.parametros.alias, this.parametros.getMantenimiento(3));
    super.addMantenimientoPorAlias(this.encabezados.alias, this.encabezados.getMantenimiento(4, false, 'TgenServicio', 'pk', 'pk.cservicio'));

    super.grabar();
  }

  validaGrabar() {
    return super.validaGrabar() && this.metodos.validaGrabar() &&
      this.parametros.validaGrabar() && this.encabezados.validaGrabar();
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.metodos.postCommit(resp, this.getDtoMantenimiento(this.metodos.alias));
    this.parametros.postCommit(resp, this.getDtoMantenimiento(this.parametros.alias));
    this.encabezados.postCommit(resp, this.getDtoMantenimiento(this.encabezados.alias));

    if (resp.cod === 'OK') {
      this.fijarClavePrincipal(this.registro.pk);
    }
  }

  mostrarLovServicio(): void {
    this.lovServicio.showDialog();
  }

  fijarLovServicioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cservicio = reg.registro.pk;
      this.mcampos.nservicio = reg.registro.nombre;

      this.fijarClavePrincipal(reg.registro.pk);

      this.consultar();
    }
  }

  fijarClavePrincipal(pk) {
    this.mfiltros.pk = pk;
    this.metodos.mfiltros.pk_cservicio = pk;
    this.parametros.mfiltros.pk_cservicio = pk;
    this.encabezados.mfiltros.pk_cservicio = pk;

    this.rqMantenimiento.cservicio = pk;
  }

  /**Muestra lov de componentes de negocio */
  mostrarLovCompNegocio(): void {
    this.lovCompNegocio.mdesabilitaFiltros['cdetalle'] = true;
    this.lovCompNegocio.mfiltros.cdetalle = 'SERV';
    this.lovCompNegocio.showDialog();
    if (!this.lovCompNegocio.consulto) {
      this.lovCompNegocio.consultar();
    }
  }

  /**Retorno de lov de componentes de negocio */
  fijarLovCompNegocioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccomponente = reg.registro.pk;
      this.registro.mdatos.ncomponente = reg.registro.nombre;
    }
  }

  inicializarArchivos() {
    this.archivoCert = this.crearNuevoArchivo();
    this.archivoCert.codigo = this.registro.carchivocertificado;
  }

  onSelectArchivoCert(event) {
    const file = event.files[0];
    this.archivoCert.nombre = file.name;
    this.archivoCert.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
    this.archivoCert.tamanio = file.size / 1024; // bytes/1024
    this.nombreArchivoGeneral = file.name;

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivoCert);
    fReader.readAsDataURL(file);
  }

  actualizaArchivoCert = (event) => {
    this.archivoCert.archivobytes = event.srcElement.result.split('base64,')[1];
    // this.actualizaArchivoNg('carchivocert', this.archivoCert.archivobytes);
  }

  esSoap() {
    if (this.estaVacio(this.registro.ccomponente) || this.registro.ccomponente.toUpperCase().indexOf("SOAP") >= 0) {
      return true;
    }
    return false;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosTipoParams: any = { 'pk_ccatalogo': 9416 };
    const consTipoParams = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltrosTipoParams, {});
    consTipoParams.cantidad = 50;
    this.addConsultaCatalogos('TIPOENVIOPARAMS', consTipoParams, this.metodos.ltipoenvioparams, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltrosTipoReq: any = { 'pk_ccatalogo': 9367 };
    const consTipoReq = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosTipoReq, {});
    consTipoReq.cantidad = 50;
    this.addConsultaCatalogos('TIPOREQUEST', consTipoReq, this.metodos.ltiporequestrest, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltrosTipoRes: any = { 'pk_ccatalogo': 9368 };
    const consTipoRes = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosTipoRes, {});
    consTipoReq.cantidad = 50;
    this.addConsultaCatalogos('TIPORESPONSE', consTipoRes, this.metodos.lcontenttype, super.llenaListaCatalogo, 'pk.cdetalle');


    const mfiltrosTipodato: any = { 'pk_ccatalogo': 6 };
    const consTipoDato = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosTipodato, {});
    consTipoDato.cantidad = 50;
    this.addConsultaCatalogos('TIPODATO', consTipoDato, this.parametros.ltipodato, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

}
