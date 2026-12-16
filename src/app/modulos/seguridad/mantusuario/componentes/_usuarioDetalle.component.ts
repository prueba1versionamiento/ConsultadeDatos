import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '../../lov/usuarios/componentes/lov.usuarios.component';
import { LovVentanillasExtensionComponent } from '@cima/modulos/generales/lov/ventanillasextension/componentes/lov.ventanillasextension.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-usuario-detalle',
  templateUrl: '_usuarioDetalle.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovVentanillasExtensionComponent]
})
export class UsuarioDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovVentanillasExtensionComponent, { static: false })
  private lovVetanilla: LovVentanillasExtensionComponent;

  public lidiomas: SelectItem[] = [{ label: '...', value: null }];
  public lcanales: SelectItem[] = [{ label: '...', value: null }];
  public lareas: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: any = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lestado: SelectItem[] = [{ label: '...', value: null }];
  public lcargos: SelectItem[] = [{ label: '...', value: null }];
  public lcargostotal: any = [];
  public ltipos: SelectItem[] = [{ label: '...', value: null }];
  public usuarioCustodio: String;

  mostrarCargosUsuario: boolean = false;
  cargoTalentoHumano: number = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TsegUsuarioDetalle', 'USUARIODETALLE', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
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

  public habilitarEdicion(): boolean {
    if (this.estaVacio(this.mfiltrosigual.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return false;
    }
    return super.habilitarEdicion();
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.encerarConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cusuario', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgenVentanillaExtension', 'nombre', 'nventanilla', 'i.pk.cventanillaextension=t.cventanillaextension and i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal and i.pk.cagencia=t.cagencia');
    if (this.mostrarCargosUsuario) {
      consulta.addSubquery('TthuEmpleadoCargo', 'ccargo', 'ccargo', 'i.pk.cpersona=t.cpersona and i.activo = true');
      consulta.addSubquery('TthuEmpleadoCargo', 'carea', 'carea', 'i.pk.cpersona=t.cpersona and i.activo = true');
    }
    this.addConsulta(consulta);
    return consulta;
  }

  public consultaDatosCustodio() {
    if (this.usuarioCustodio !== null) {
      this.mfiltrosesp.pk_cpersona = `in (select tud.cpersona from TsegUsuarioDetalle tud where  tud.pk.cusuario = '${this.usuarioCustodio}' and tud.estatuscusuariocdetalle = 'ACT')`;
      const consulta = super.crearConsulta('TperPersonaDetalle', 'N', 't.pk.cpersona', {}, this.mfiltrosesp);
      consulta.setCantidad(1);
      this.addConsultaPorAlias('USUARIOCUSTODIO', consulta);
      super.consultar();
      super.encerarConsulta();
      this.consulto = true;
    }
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
    if (this.registro.csucursal !== undefined) {
      this.fijarListaAgencias(this.registro.csucursal);
    }
    if (this.registro?.mdatos?.ccargo !== undefined) {
      this.cargoTalentoHumano = this.registro.mdatos.ccargo;
      this.fijarListaCargos(this.registro.mdatos.ccargo, this.registro.mdatos.carea);
    }
    if (!this.estaVacio(resp.USUARIODETALLE) && !this.consulto) {
      this.usuarioCustodio = resp.USUARIODETALLE.cusuariocustodio;
      this.consultaDatosCustodio();
    }
    if (!this.estaVacio(resp.USUARIOCUSTODIO)) {
      this.mcampos.npersonacustodio = resp.USUARIOCUSTODIO.nombre;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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
  }



  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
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

  fijarListaCargos(ccargo: number, carea: number) {
    this.lcargos = [];
    this.lcargos.push({ label: '...', value: null });
    for (const i in this.lcargostotal) {
      if (this.lcargostotal.hasOwnProperty(i)) {
        const reg: any = this.lcargostotal[i];
        if (reg !== undefined && reg.pk.carea === carea && reg.pk.ccargo === ccargo) {
          this.lcargos.push({ label: reg.nombre, value: reg.pk.ccargo });
        }
      }
    }
  }

  /**Validar parametro para mostrar cargos usuario. */
  public validarCargoUsuario(parametros: any) {
    this.mostrarCargosUsuario = parametros?.texto === 'true';
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuariocustodio = reg.registro.mdatos.cusuario;
      this.mcampos.npersonacustodio = reg.registro.mdatos.npersona;
      setTimeout(() => {
        this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
      }, 100);
    }
  }

  /**Muestra lov de ventanillas */
  mostrarLovVentanilla(): void {
    if (this.estaVacio(this.registro.cagencia) || this.estaVacio(this.registro.csucursal)) {
      return this.mostrarMensajeError('DEBE SELECCIONAR UNA SUCURSAL CON SU RESPECTIVA AGENCIA');
    }

    this.limpiarMensajes();

    this.lovVetanilla.mfiltrosigual.pk_csucursal = this.registro.csucursal;
    this.lovVetanilla.mfiltrosigual.pk_cagencia = this.registro.cagencia;
    this.lovVetanilla.mfiltrosigual.pk_ccompania = this.registro.pk.ccompania;
    this.lovVetanilla.showDialog();
    this.lovVetanilla.consultar();
  }

  /**Retorno de lov de ventanillas. */
  fijarLovVentanillaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cventanillaextension = reg.registro.pk.cventanillaextension;
      this.registro.mdatos.nventanilla = reg.registro.nombre;
    }
  }

}
