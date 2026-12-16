import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosOriginacionComponent } from '@cima/modulos/originacion/lov/usuarios/lov.usuarios.component';
import { LovBpmGruposComponent } from '@cima/modulos/bpm/lov/bpmgrupos/componentes/lov.bpmgrupos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';


@Component({
  selector: 'app-tramite-regla-niveles',
  templateUrl: 'tramiteReglaNiveles.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovBpmGruposComponent]
})
export class TramiteReglaNivelesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild("lovusuario", { static: false })
  private lovUsuarios: LovUsuariosOriginacionComponent;

  @ViewChild(LovBpmGruposComponent, { static: false })
  private lovGrupos: LovBpmGruposComponent;

  public ltareas: SelectItem[] = [{ label: '...', value: null }];
  public larreglopagos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTramiteReglaNiveles', 'TBPMTRAMITEREGLANIVELES', false, true);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctarea', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'nctarea', 'i.pk=t.pk.ctarea');
    consulta.addSubquery('TcarTipoArregloPago', 'nombre', 'nctipoarreglopagos', 'i.pk=t.ctipoarreglopagos');
    consulta.addSubquery('TbpmGrupos', 'nombre', 'ngrupo', 'i.pk=t.cgrupo');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuario)');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }


  validaFiltrosConsulta(): boolean {
    return true;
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

    const consultaTarea = super.crearConsulta('TbpmTareaParam', 'Y', 't.nombre', null, null, null);
    consultaTarea.cantidad = 500;
    this.addConsultaCatalogos('LTIPOTAREA', consultaTarea, null, null, 'pk');

    const consultaArregloPagos = super.crearConsulta('TcarTipoArregloPago', 'Y', 't.nombre', null, null, null);
    consultaArregloPagos.cantidad = 20;
    this.addConsultaCatalogos('LARREGLOPAGOS', consultaArregloPagos, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

    const ltareas: any[] = resp.LTIPOTAREA;
    if (ltareas) {
      this.ltareas = ltareas.map(o => {
        return {
          value: o.pk,
          label: o.pk + ' - ' + o.nombre
        }
      });
      this.ltareas.unshift({ label: '...', value: null })
    }

    const larreglo: any[] = resp.LARREGLOPAGOS;
    if (larreglo) {
      this.larreglopagos = larreglo.map(o => {
        return {
          value: o.pk,
          label: o.nombre
        }
      });
      this.larreglopagos.unshift({ value: "NUE", label: "NUEVA SOLICITUD" })
      this.larreglopagos.unshift({ label: '...', value: null })
    }
  }

  fijarTipoTarea() {
    const opcion = this.ltareas.find(op => op.value === this.registro.pk.ctarea)
    if (opcion) {
      this.registro.mdatos.nctarea = opcion.label;
    }
  }

  fijarTipoArregloPagos() {
    const opcion = this.larreglopagos.find(op => op.value === this.registro.ctipoarreglopagos)
    if (opcion) {
      this.registro.mdatos.nctipoarreglopagos = opcion.label;
    }
  }

  /* love usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuario = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
    }
  }


  /**Muestra lov de grupos de bpm */
  mostrarLovGrupos(): void {
    this.lovGrupos.showDialog();
  }

  /**Retorno de lov de grupos de bpm. */
  fijarLovGruposSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cgrupo = reg.registro.pk;
      this.registro.mdatos.ngrupo = reg.registro.nombre;
    }
  }


}
