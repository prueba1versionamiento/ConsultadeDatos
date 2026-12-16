import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';

@Component({
  selector: 'app-empleado-mantenimiento',
  templateUrl: 'empleadomantenimiento.html',
  standalone: false
})
export class EmpleadomantenimientoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;


  public ltipodiscapacidad: SelectItem[] = [{ label: '...', value: null }];
  public ltiposangre: SelectItem[] = [{ label: '...', value: null }];
  public ltipolicencia: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperEmpleado', 'TPEREMPLEADO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.consultarCatalogos();
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {

    super.crearNuevo();

    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.ctipodiscapacidadcatalogo = 1032;
    this.registro.ctiposangrecatalogo = 1030;
    this.registro.ctipolicenciacatalogo = 1031;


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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ctipodiscapacidaddetalle', 'i.pk.ccatalogo = t.ctipodiscapacidadcatalogo and i.pk.cdetalle = t.ctipodiscapacidaddetalle ');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ctiposangredetalle', 'i.pk.ccatalogo = t.ctiposangrecatalogo and i.pk.cdetalle = t.ctiposangredetalle ');

    consulta.cantidad = 80;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.pk.cpersona = reg.registro.cpersona;

    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();


    const mfiltroSangre: any = { 'pk_ccatalogo': 1030 };
    const consultaSangre = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltroSangre);
    consultaSangre.cantidad = 100;
    this.addConsultaCatalogos('TIPOSANGRE', consultaSangre, this.ltiposangre, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltroLicencia: any = { 'pk_ccatalogo': 1031 };
    const consultaLicencia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltroLicencia);
    consultaLicencia.cantidad = 100;
    this.addConsultaCatalogos('TIPOLICENCIA', consultaLicencia, this.ltipolicencia, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltroOrIng: any = { 'pk_ccatalogo': 1032 };
    const consultaOrgIng = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltroOrIng);
    consultaOrgIng.cantidad = 100;
    this.addConsultaCatalogos('TIPODISCA', consultaOrgIng, this.ltipodiscapacidad, super.llenaListaCatalogo, 'pk.cdetalle');



    this.ejecutarConsultaCatalogos();
  }


}
