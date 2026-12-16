import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-nivel-usuario',
  templateUrl: 'thuNivelUsuario.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent],
})
export class ThuNivelUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuNivelUsuario', 'THUNIVELUSUARIO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TthuNivel', 'nombre', 'nnivel', 'i.pk = t.cnivel');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuario', `i.pk.cpersona = (select k.cpersona from TsegUsuarioDetalle k where k.pk.cusuario = t.cusuario)`);
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaNivel = super.crearConsulta('TthuNivel', 'Y', 't.nombre', null, null, null);
    consultaNivel.cantidad = 20;
    this.addConsultaCatalogos('NIVEL', consultaNivel, this.lnivel, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos['nusuario'] = reg.registro.mdatos.npersona;
      this.registro.cusuario = reg.registro.mdatos.cusuario;
    }
  }

}
