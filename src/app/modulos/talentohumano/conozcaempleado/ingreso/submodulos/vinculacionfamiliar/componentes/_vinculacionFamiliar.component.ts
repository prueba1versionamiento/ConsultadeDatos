import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';


@Component({
  selector: 'app-persona-vin-familiar',
  templateUrl: '_vinculacionFamiliar.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class VinculacionFamiliarComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersonavinculada', { static: false })
  private lovPersonasVinculada: LovPersonasComponent;

  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  private CVINCULACION_APODERADO = 27;
  msgs: Message[];

  @Input()
  informacionAdicional: BaseComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuVinculacionFamiliar', 'PERVINCFAMILIAR', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (!this.estaVacio(this.mfiltros.pk_cconpersona)) {
      this.registro.pk.cconpersona = this.mfiltros.pk_cconpersona;
    }
    this.verificarLista();
  }

  actualizar() {
    if (this.validarVinculacionesNaturales()) {
      return;
    }
    super.actualizar();
    this.verificarLista();
  }

  eliminar() {
    super.eliminar();
    this.verificarLista();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
  }

  public crearDtoConsulta(): Consulta {

    if (this.tran === 62) {
      this.entityBean = 'TperVinculacionFamiliar';
      const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonavinculada', 'i.pk.cpersona = t.pk.cpersonavinculada');
      consulta.addSubquery('TperTipoVinculacion', 'nombre', 'ntipovinculacion', 'i.pk = t.ctipovinculacion');
      consulta.cantidad = 100;
      this.addConsulta(consulta);
      return consulta;
    } else {
      this.fijarFiltrosConsulta();
      const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
      consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonavinculada', 'i.pk.cpersona = t.cpersonavinculada');
      consulta.addSubquery('TperTipoVinculacion', 'nombre', 'ntipovinculacion', 'i.pk = t.ctipovinculacion');
      this.addConsulta(consulta);
      consulta.cantidad = 100;
      return consulta;
    }
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    //VERIFICAR NUM CARGAS FAMILIARES
    if (resp.cod === 'OK') {
      this.verificarLista();
    }
  }

  verificarLista() {
    let totalcargafamiliar = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.escarga) && item.escarga) {
          totalcargafamiliar = totalcargafamiliar + 1;
        }
      }
    }
    this.informacionAdicional.registro.cargasfamiliares = totalcargafamiliar;
  }



  grabar(): void {
    if (this.validarVinculacionesNaturales()) {
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  mostrarLovPersonaVinculada(): void {
    this.lovPersonasVinculada.showDialog();
  }

  fijarLovPersonaVinculadaSelec(reg: any): void {
    if (reg.registro !== undefined) {

      if (this.tran === 62) {
        this.registro.pk.cpersonavinculada = reg.registro.cpersona;
      } else {
        this.registro.cpersonavinculada = reg.registro.cpersona;
      }
      this.registro.mdatos.npersonavinculada = reg.registro.nombre;
    }
  }

  validarVinculacionesNaturales(): boolean {
    this.msgs = [];
    const cpVinculada = (obj: any) =>
      this.tran === 62 ? obj.pk?.cpersonavinculada : obj.cpersonavinculada;

    const vinculacionesExistentes = this.lregistros.filter(
      item => cpVinculada(item) === cpVinculada(this.registro)
    );
    const cantVinculaciones = vinculacionesExistentes.length;
    const tipoNuevo = this.registro.ctipovinculacion;

    if (!this.registro.esnuevo) {
      const duplicadoTipo = vinculacionesExistentes.some(
        item => item.ctipovinculacion === tipoNuevo
      );
      if (duplicadoTipo) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'LA PERSONA YA POSEE UNA VINCULACIÓN DEL MISMO TIPO' }];
        return true;
      }
      return false;
    }

    if (tipoNuevo === this.CVINCULACION_APODERADO) {
      const apoderadoDuplicado = vinculacionesExistentes.some(
        item => item.ctipovinculacion === this.CVINCULACION_APODERADO
      );
      if (apoderadoDuplicado) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'PERSONA [' + this.registro.mdatos.npersonavinculada + '] YA SE ENCUENTRA REGISTRADO COMO APODERADO' }];
        return true;
      }
    }

    if (cantVinculaciones >= 2) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'NO SE PERMITEN MÁS DE 2 VINCULACIONES PARA UNA MISMA PERSONA' }];
      return true;
    }

    if (cantVinculaciones === 1) {
      const existeApoderado = vinculacionesExistentes.some(
        item => item.ctipovinculacion === this.CVINCULACION_APODERADO
      );
      const nuevaEsApoderado = tipoNuevo === this.CVINCULACION_APODERADO;

      if (!existeApoderado && !nuevaEsApoderado) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SOLO SE PERMITE REGISTRAR UNA SEGUNDA VINCULACIÓN DE TIPO APODERADO' }];
        return true;
      }
    }

    if (this.tran === 62) {
      this.registro.pk.casignacion = cantVinculaciones + 1;
    } else {
      this.registro.casignacion = cantVinculaciones + 1;
    }

    return false;
  }
}
