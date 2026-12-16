import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovTarjetaTransaccionComponent } from '@cima/modulos/tarjetacredito/lov/lovtarjetatransaccion/componentes/lov.tarjetaTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-reasignacion-usuario',
  templateUrl: 'reasignacionUsuario.html',
  standalone: true,
  imports: [SharedModule, LovTarjetaTransaccionComponent, LovUsuariosComponent],
})
export class ReasignacionUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTarjetaTransaccionComponent, { static: false })
  private lovTarjetaTransaccion: LovTarjetaTransaccionComponent;

  @ViewChild('usuarioareasignar', { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('usuarioasignado', { static: false })
  private lovUsuariosAsignados: LovUsuariosComponent;

  public usuario: any = {};

  registroTransferencia: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrTransferenciaDetalle', 'LTRANSFDETALLE', false, true);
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
    this.consultaDtoUsuario();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.limpiarFiltros();
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TtcrOperacion', 'cpersona', 'cpersona', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'nombretarjeta', 'nombretarjeta', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'numerotarjeta', 'numerotarjeta', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'cupoautorizado', 'cupoautorizado', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'segurodesgravamen', 'segurodesgravamen', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TtcrOperacion', 'csolicitud', 'csolicitud', 'i.pk=t.pk.coperacion and i.cpersona in (select s.cpersona from TtcrSolicitud s where s.pk = i.csolicitud)'); // para mostrar las personas con la solicitud principal
    consulta.addSubquery('TtcrOperacion', 'cestatus', 'estatus', 'i.pk=t.pk.coperacion'); // para mostrr el estatus del coperacion
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona in (select s.cpersona from TtcrOperacion s where s.pk = t.pk.coperacion)'); // mostrar la identificacion del remitente de la tarjeta
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal in (select s.csucursaldestino from TtcrTransferencia s where s.pk.fingreso = t.pk.fingreso and s.pk.secuencia = t.pk.secuencia and s.pk.cusuarioorigen = t.pk.cusuarioorigen)'); // mostrar el nombre de la sucursal destino (anterior)
    this.addConsulta(consulta);
    return consulta;
  }

  public consultaDtoUsuario() {
    this.limpiarFiltros();
    if (this.mcampos.cusuariodestino !== undefined && this.mcampos.cusuariodestino !== null) {

      this.mfiltrosesp.pk_cpersona = `in (select tud.cpersona from TsegUsuarioDetalle tud where  tud.pk.cusuario = '${this.mcampos.cusuariodestino}' and tud.estatuscusuariocdetalle = 'ACT')`;
      const consulta = super.crearConsulta('TperPersonaDetalle', 'N', 't.pk.cpersona', {}, this.mfiltrosesp);
      consulta.setCantidad(1);
      this.addConsultaPorAlias('USUARIODETALLE', consulta);
    }
  }

  private fijarFiltrosConsulta() {
    if (this.mod == 37 && this.tran == 26) {
      this.mfiltrosesp.pk_coperacion = 'in (select pk from TtcrOperacion where cestatus = \'REC\')';
    }
  }

  private limpiarFiltros() {
    delete this.mfiltrosesp.pk_coperacion;
    delete this.mfiltrosesp.pk_cpersona;
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if ('USUARIODETALLE' in resp) {
      this.mcampos.npersonadestino = resp.USUARIODETALLE.nombre;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.mod === 37 && this.tran === 26) {
      if (this.estaVacio(this.usuario.cusuarioAsignado) || this.estaVacio(this.usuario.nombreUsuarioAsignado)) {
        return this.mostrarMensajeError('SELECCIONAR UN USUARIO ASIGNADO');
      }
      if (this.usuario.cSucursalUsuarioAsignado != this.usuario.csucursal) { //revisar esta validacion
        return this.mostrarMensajeError('EL USUARIO AL QUE REASIGNA DEBE PERTENECER A LA MISMA AGENCIA');
      }
    }

    if (this.estaVacio(this.mcampos.fingreso) || this.estaVacio(this.mcampos.cusuarioorigen) || this.estaVacio(this.mcampos.secuencia)) {
      return this.mostrarMensajeError('SELECCIONAR TRANSFERENCIA');
    }

    if (this.estaVacio(this.usuario.cusuario)) {
      return this.mostrarMensajeError('OBLIGATORIO SELECCIONAR EL USUARIO DE REASIGNACIÓN');
    }

    if (this.mcampos.cusuarioorigen === this.usuario.cusuario) { //revisar esta validacion
      return this.mostrarMensajeError('EL NUEVO USUARIO NO PUEDE SER EL MISMO QUE EL USUARIO QUE REMITIO LAS TARJETAS');
    }

    if (this.mcampos.cusuariodestino === this.usuario.cusuario) { //revisar esta validacion
      return this.mostrarMensajeError('EL NUEVO USUARIO NO PUEDE SER EL MISMO QUE EL USUARIO ANTERIOR');
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.fingreso = this.mcampos.fingreso;
    this.rqMantenimiento.cusuarioorigen = this.mcampos.cusuarioorigen;
    this.rqMantenimiento.secuencia = this.mcampos.secuencia;
    this.rqMantenimiento.cusuariodestino = this.usuario.cusuario;
    super.grabar({ multiplecommit: false });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  /**Muestra lov de Caja Transferencia */
  mostrarLovCajaTransferencia(): void {
    const validarTransaccion = (this.mod === 37 && this.tran === 26);
    if (validarTransaccion) {
      if (this.estaVacio(this.usuario.cusuarioAsignado) || this.estaVacio(this.usuario.nombreUsuarioAsignado)) {
        return this.mostrarMensajeError('DEBE SELECCIONAR UN USUARIO ASIGNADO');
      }
      this.lovTarjetaTransaccion.mfiltros.estatus = 'P';
      this.lovTarjetaTransaccion.mfiltrosigual.cusuariodestino = this.usuario.cusuarioAsignado;
    } else {
      let mfiltrosEsp = {
        'estatus': 'in(\'I\', \'P\')'
      }
      this.lovTarjetaTransaccion.mfiltrosesp = mfiltrosEsp;
      this.lovTarjetaTransaccion.mfiltrosigual.cusuariodestino = this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.lovTarjetaTransaccion.consultar();
    this.lovTarjetaTransaccion.showDialog();
  }

  /**Retorno de lov Caja Transferencia. */
  fijarLovCajaTransferenciaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registroTransferencia = reg.registro;
      this.mfiltros.pk_fingreso = reg.registro.fingreso;
      this.mfiltros.pk_cusuarioorigen = reg.registro.cusuarioorigen;
      this.mfiltros.pk_secuencia = reg.registro.secuencia;
      this.mcampos.nombreSucursalOrigen = reg.registro.nombreSucursalOrigen;
      this.mcampos.nombreAgenciaOrigen = reg.registro.nombreAgenciaOrigen;
      //campos para permitir mantenimiento a la base
      this.mcampos.cusuarioorigen = reg.registro.cusuarioorigen;
      this.mcampos.fingreso = reg.registro.fingreso;
      this.mcampos.secuencia = reg.registro.secuencia;
      //campos de visualizacion en front para el usuario
      this.mcampos.cusuariodestino = reg.registro.cusuariodestino;
      this.mcampos.npersonadestino = reg.registro.nUsuarioDestino;
    }
    this.consultar();
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuariosAsignados(): void {
    this.lovUsuariosAsignados.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuariosAsignados.mostrarSucursal = this.tran === 27 ? false : (this.tran === 26 ? true : false);
    this.lovUsuariosAsignados.mfiltrosigual.csucursal = this.tran === 26 ? null : this.appService.dtoServicios.mradicacion.csucursal;
    this.lovUsuariosAsignados.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosAsignadosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.usuario.cusuarioAsignado = reg.registro.mdatos.cusuario;
      this.usuario.nombreUsuarioAsignado = reg.registro.mdatos.npersona;
      this.usuario.cSucursalUsuarioAsignado = reg.registro.mdatos.csucursal;
    }
  }


  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.mfiltrosigual.estatuscusuariocdetalle = 'ACT';
    this.lovUsuarios.mostrarSucursal = this.tran === 27 ? false : (this.tran === 26 ? true : false);
    this.lovUsuarios.mfiltrosigual.csucursal = this.tran === 26 ? null : this.appService.dtoServicios.mradicacion.csucursal;
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.usuario.cusuario = reg.registro.mdatos.cusuario;
      this.usuario.npersona = reg.registro.mdatos.npersona;
      this.usuario.csucursal = reg.registro.mdatos.csucursal;
    }
  }

  muestraEstatusOperacion(estatus: any) {
    let descripcion = '';
    switch (estatus) {
      case 'REC':
        descripcion = 'RECIBIDO';
        break;
      case 'ESO':
        descripcion = 'ENTREGADO A SOCIO';
        break;
      case 'ENT':
        descripcion = 'ENTREGADO';
        break;
      case 'APR':
        descripcion = 'APROBADO';
        break;
      default:
        descripcion = '';
        break;
    }
    return descripcion;
  }

}
