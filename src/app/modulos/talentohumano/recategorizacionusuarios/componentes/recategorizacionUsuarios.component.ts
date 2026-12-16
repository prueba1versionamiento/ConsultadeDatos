import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovEmpleadoCargoComponent } from '@cima/modulos/talentohumano/lov/empleadocargo/componentes/lov.empleadoCargo.component';
import { SelectItem } from 'primeng/api';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-recategorizacion-usuarios',
  templateUrl: 'recategorizacionUsuarios.html',
  standalone: true,
  imports: [FileUploadModule, SharedModule, LovEmpleadoCargoComponent],
})
export class RecategorizacionUsuariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovEmpleadoCargoComponent, { static: false })
  lovcargos: LovEmpleadoCargoComponent

  idrelacionado: any;

  msgs: Message[];

  public lnivel: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleadoCargo', 'TTHUEMPLEADOCARGO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCargo', 'nombre', 'nombrecargo', 'i.pk.ccargo = t.ccargo and i.pk.carea = t.carea');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nombrenivel', 'i.pk.ccatalogo = t.ccatalogonivel and i.pk.cdetalle = t.cdetallenivel');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    // this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
    this.consultarCatalogos();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }


  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**
     * La consulta se ejecuta en lov de personas
     */
  public manejarDatosLovPersonas(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
  }

  showDialogPersona() {
    this.lovcargos.displayLov = true;
  }

  /**Muestra lov de operaciones */
  mostrarLovCargoEmpleado(): void {
    this.lovcargos.showDialogPersona();
  }

  fijarLovCargoEmpleadoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.pk_cpersona = reg.registro.mcampos.cpersona;
      this.mfiltros.carea = reg.registro.carea;
      this.mfiltros.ccargo = reg.registro.ccargo;
      this.mfiltros.activo = true;
      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consTipoVinc = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', {}, {}, { pk_ccatalogo: 80, activo: true });
    this.addConsultaCatalogos('CATALOGONIVEL', consTipoVinc, this.lnivel, super.llenaListaCatalogo, 'pk.cdetalle');
    this.ejecutarConsultaCatalogos();
  }

  cambiarTipoVinculacion(event: any): any {
    for (const i in this.lnivel) {
      if (this.lnivel.hasOwnProperty(i)) {
        if (this.lnivel[i].value === null || this.lnivel[i].value === undefined) {
          continue; // Salta a la siguiente iteración si value es null o undefined
        }
        if (this.lnivel[i].value === this.registro.cdetallenivel) {
          this.registro.mdatos.nombrenivel = this.lnivel[i].label;
          this.registro.ccatalogonivel = 80;
        }
      }
    }
  }

}
