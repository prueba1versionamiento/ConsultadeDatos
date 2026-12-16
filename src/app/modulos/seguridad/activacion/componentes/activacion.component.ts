import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovUsuariosComponent } from '../../lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-activacion',
  templateUrl: 'activacion.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovUsuariosComponent],
})
export class ActivacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public lidiomas: SelectItem[] = [{ label: '...', value: null }];

  public lcanales: SelectItem[] = [{ label: '...', value: null }];

  public lareas: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lmotivoactivacion: SelectItem[] = [{ label: '...', value: null }];

  private estatuscusuariocdetalleanterior;



  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TsegUsuarioDetalle', 'USUARIODETALLE', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.verificaValidacionForm = false;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.motivoactivacionccatalogo = 9378;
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
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cusuario', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.validaUsuarioRequerido();
    if (this.registro.csucursal !== undefined) {
      this.fijarListaAgencias(this.registro.csucursal);
    }

    this.registro.observacion = '';
    this.estatuscusuariocdetalleanterior = this.registro.estatuscusuariocdetalle;
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (!this.validaUsuarioRequerido()) {
      return;
    }
    if (this.registro.estatuscusuariocdetalle === 'ACT') {
      this.mostrarMensajeError('EL USUARIO YA SE ENCUENTRA ACTIVO');
      return;
    }
    if (this.estaVacio(this.registro.observacion)) {
      this.mostrarMensajeError('OBSERVACION REQUERIDA');
      return;
    }
    if (this.estatuscusuariocdetalleanterior === 'CRE') {
      this.registro.cambiopassword = '1';
    }
    this.registro.estatuscusuariocdetalle = 'ACT';
    this.actualizar();

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod !== 'OK') {
      this.registro.estatuscusuariocdetalle = this.estatuscusuariocdetalleanterior;
    }
  }

  validaGrabar() {
    if (!super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL]')) {
      this.registro.estatuscusuariocdetalle = this.estatuscusuariocdetalleanterior;
    }
    return super.validaGrabar();
  }

  validaUsuarioRequerido(): boolean {
    if (this.registro.pk.cusuario === undefined) {
      this.mostrarMensajeError('USUARIO NO ASIGNADO');
      return false;
    }
    return true;
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Muestra lov de usuario */
  mostrarLovUsuario(): void {
    this.lovUsuarios.showDialog();
  }
  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mfiltros.cpersona = reg.registro.cpersona;

      this.lovUsuarios.mfiltrosigual["pd.cpersona"] = reg.registro.cpersona;
      this.lovUsuarios.consultar();
      this.lovUsuarios.showDialog();
    }
  }

  fijarLovUsuario(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltrosigual.cpersona = reg.registro.mdatos.cpersona;
      this.mfiltrosigual.pk_cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaIdioma = super.crearConsulta('TgenIdioma', 'Y', 't.nombre', {}, {});
    consultaIdioma.cantidad = 50;
    this.addConsultaCatalogos('IDOMA', consultaIdioma, this.lidiomas, super.llenaListaCatalogo);

    const consultaCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    consultaCanal.cantidad = 50;
    this.addConsultaCatalogos('CANALES', consultaCanal, this.lcanales, super.llenaListaCatalogo);

    const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
    consultaArea.cantidad = 1000;
    this.addConsultaCatalogos('AREA', consultaArea, this.lareas, super.llenaListaCatalogo, 'pk.carea');

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 200;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 2000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagencias, super.llenaListaCatalogo);

    const mfiltrosCatMotivActivacion: any = { 'pk_ccatalogo': 9378 };
    const consMotAct = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosCatMotivActivacion, null);
    consMotAct.cantidad = 50;
    this.addConsultaCatalogos('MOTIVOACTIVACION', consMotAct, this.lmotivoactivacion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    this.lagenciastotal = resp.AGENCIA;
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }
}
