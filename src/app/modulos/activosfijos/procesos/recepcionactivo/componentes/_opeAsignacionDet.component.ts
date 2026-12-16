import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovActivosComponent } from '@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component';
import { SelectItem } from 'primeng/api';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ope-asignacion-det',
  templateUrl: '_opeAsignacionDet.html',
  standalone: true,
  imports: [SharedModule, LovActivosComponent]
})
export class OpeAsignacionDetComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formAsignacionDet', { static: true })
  formAsignacionDet: NgForm;

  @ViewChild(LovActivosComponent, { static: false })
  private lovActivos: LovActivosComponent;

  @Input() esRecepcionUsuario: boolean = false;

  public lestadosConservacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TacfOperacionAsignacionDet', 'ASIGNACIONDET', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.estconservrecibeccatalogo = 9375;
    this.registro.esrechazado = false;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.casignacion, orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TacfOperacion', 'nombre', 'nactivo', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TacfOperacion', 'valorreavaluo', 'valorreavaluo', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TacfOperacion', 'valorcompra', 'valorcompra', 'i.pk=t.pk.coperacion');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadoentrega', 'i.pk.ccatalogo=t.estconserventregaccatalogo and i.pk.cdetalle=t.estconserventregacdetalle');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ndisponibilidad', 'i.pk.ccatalogo=t.disposicionccatalogo and i.pk.cdetalle=t.disposicioncdetalle');
    consulta.addSubqueryPorSentencia('select p.nombre from TgenTipoProducto p where (p.pk.cmodulo, p.pk.cproducto, p.pk.ctipoproducto)=(select o.cmodulo, o.cproducto, o.ctipoproducto from TacfOperacion o where o.pk=t.pk.coperacion)', 'ntipo');

    consulta.cantidad = 1500;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltrosesp.crecepcion = 'is null';
    this.mfiltrosesp.casignacion = 'in(select a.pk from TacfOperacionAsignacion a where a.cpersonaasignada=' + this.mcampos.cpersona + ')';
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (!this.estaVacio(this.lregistros)) {
      for (const reg of this.lregistros) {
        reg.mdatos.seleccionado = false;
        reg.esrechazado = reg.esrechazado === true || reg.esrechazado === 1 || reg.esrechazado === '1';
        if (this.esRecepcionUsuario) {
          reg.estconservrecibecdetalle = reg.estconserventregacdetalle;
        }
      }
      this.actualizaRegistrosOriginales();
      this.validarActivosDiferentesFechas(this.lregistros);
    }
  }

  validarActivosDiferentesFechas(lregistros: any[]) {
    if (this.estaVacio(lregistros)) {
      return;
    }

    const coperacionAsignaciones = new Map<any, Set<any>>();
    for (const reg of lregistros) {
      if (reg.pk && reg.pk.coperacion !== undefined && reg.pk.casignacion !== undefined) {
        if (!coperacionAsignaciones.has(reg.pk.coperacion)) {
          coperacionAsignaciones.set(reg.pk.coperacion, new Set());
        }
        coperacionAsignaciones.get(reg.pk.coperacion).add(reg.pk.casignacion);
      }
    }

    let mostrarDialogo = false;
    for (const [coperacion, asignaciones] of coperacionAsignaciones.entries()) {
      if (asignaciones.size > 1) {
        mostrarDialogo = true;
        break;
      }
    }

    if (mostrarDialogo) {
      this.appService.confirmationService.confirm({
        message: 'Se han detectado más de dos activos asignados en fechas diferentes. Comuníquese inmediatamente con el responsable de Activos Fijos para su revisión.',
        header: 'Aviso',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Aceptar',
        rejectVisible: false,
        accept: () => { },
        reject: () => { }
      });
    }
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  validaGrabar() {
    if (!this.formAsignacionDet.valid) {
      this.mostrarMensajeError('COMPLETAR LA INFORMACIÓN REQUERIDA');
      return;
    }
    return super.validaGrabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  mostrarLovActivos(): void {
    this.lovActivos.mfiltrosigual.cestatus = 'VIG';
    this.lovActivos.mfiltrosesp.casignacion = 'is null';
    if (!this.lovActivos.consulto) {
      this.lovActivos.consultar();
    }
    this.lovActivos.showDialog();
  }

  fijarLovActivoSelec(reg: any): void {
    if (!this.estaVacio(reg.registro)) {
      if (this.existeActivo(reg.registro)) {
        this.mostrarMensajeError('ACTIVO YA AGREGADO');
        return;
      }
      this.crearNuevo();
      this.registro.pk.coperacion = reg.registro.cope;
      this.registro.mdatos.nactivo = reg.registro.nombre;
      this.registro.mdatos.ntipo = reg.registro.ntipo;
      this.registro.mdatos.valor = reg.registro.va;

      this.actualizar();
    }
  }

  existeActivo(reg) {
    let existe = false;
    for (const item of this.lregistros) {
      if (item.pk.coperacion === reg.cope) {
        existe = true;
        break;
      }
    }
    return existe;
  }

  onSeleccionarChange(reg: any): void {
    if (reg.mdatos.seleccionado) {
      reg.esrechazado = false;
    }
  }

  onRechazarChange(reg: any): void {
    if (reg.esrechazado) {
      reg.mdatos.seleccionado = false;
    }
  }

}
